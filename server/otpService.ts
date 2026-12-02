import nodemailer from 'nodemailer';
import { Resend } from 'resend';
import crypto from 'crypto';
import { validateCollegeEmail } from '../src/utils/domainValidator';
import { extractNameFromEmail } from '../src/utils/nameHelper';

// Ephemeral secure fallback salt if OTP_SALT is not configured in environment
const OTP_HASH_SALT = process.env.OTP_SALT || crypto.randomBytes(32).toString('hex');

interface OtpRecord {
  email: string;
  codeHash: string;
  createdAt: number;
  expiresAt: number;
  attempts: number;
  sendCountInWindow: number;
  firstSentAt: number;
}

// In-Memory OTP store
const inMemoryOtpStore = new Map<string, OtpRecord>();

// Clean up expired OTPs periodically
setInterval(() => {
  const now = Date.now();
  for (const [email, record] of inMemoryOtpStore.entries()) {
    if (now > record.expiresAt + 60000) {
      inMemoryOtpStore.delete(email);
    }
  }
}, 60000);

/**
 * Hash a 4-digit code with SHA-256 and secret salt
 */
export function hashOtpCode(code: string, email: string): string {
  return crypto
    .createHash('sha256')
    .update(`${email.toLowerCase().trim()}:${code}:${OTP_HASH_SALT}`)
    .digest('hex');
}

/**
 * Generate a cryptographically random 4-digit numeric code (1000 - 9999)
 */
export function generate4DigitCode(): string {
  return crypto.randomInt(1000, 10000).toString();
}

/**
 * Nodemailer Transporter with Gmail SMTP
 */
function createEmailTransporter() {
  const gmailUser = process.env.GMAIL_USER || process.env.EMAIL_USER;
  const gmailPass = process.env.GMAIL_APP_PASSWORD || process.env.EMAIL_PASS || process.env.EMAIL_PASSWORD;

  if (!gmailUser || !gmailPass) {
    return null;
  }

  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: gmailUser,
      pass: gmailPass.replace(/\s+/g, '')
    }
  });
}

function buildOtpHtml(code: string, userName: string, instName: string): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>CampusConnect Verification Code</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0B1120; color: #F8FAFC;">
  <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="min-height: 100vh; background-color: #0B1120;">
    <tr>
      <td align="center" style="padding: 40px 15px;">
        <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 520px; background: linear-gradient(180deg, #1E293B 0%, #0F172A 100%); border-radius: 24px; border: 1px solid #334155; overflow: hidden; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);">
          <tr>
            <td style="padding: 36px 32px 24px 32px; text-align: center; border-bottom: 1px solid #334155;">
              <div style="display: inline-block; background-color: #F59E0B; width: 48px; height: 48px; border-radius: 14px; line-height: 48px; text-align: center; font-size: 24px; margin-bottom: 16px;">
                🎓
              </div>
              <h1 style="margin: 0 0 6px 0; color: #FFFFFF; font-size: 22px; font-weight: 800; letter-spacing: -0.5px;">
                ${instName}
              </h1>
              <p style="margin: 0; color: #94A3B8; font-size: 13px; font-weight: 500;">
                CampusConnect AI Sign-In Verification
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding: 32px 32px 28px 32px;">
              <p style="margin: 0 0 16px 0; color: #E2E8F0; font-size: 15px; line-height: 24px;">
                Hello <strong>${userName}</strong>,
              </p>
              <p style="margin: 0 0 24px 0; color: #94A3B8; font-size: 14px; line-height: 22px;">
                Use the following 4-digit verification code to complete your CampusConnect sign-in. This code is valid for <strong>5 minutes</strong>.
              </p>
              <div style="background-color: #020617; border: 2px solid #F59E0B; border-radius: 18px; padding: 24px; text-align: center; margin: 24px 0;">
                <div style="font-size: 40px; font-weight: 900; letter-spacing: 14px; color: #FBBF24; font-family: 'Courier New', Courier, monospace; margin-left: 14px;">
                  ${code}
                </div>
                <div style="margin-top: 10px; color: #94A3B8; font-size: 12px; font-weight: 600;">
                  Expires in 5 minutes • Max 5 attempts
                </div>
              </div>
              <div style="background-color: rgba(245, 158, 11, 0.1); border-left: 3px solid #F59E0B; padding: 12px 16px; border-radius: 8px; margin: 24px 0 0 0;">
                <p style="margin: 0; color: #FCD34D; font-size: 12px; line-height: 18px;">
                  🔒 <strong>Security Warning:</strong> Never share this 4-digit code with anyone.
                </p>
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding: 20px 32px; background-color: #020617; text-align: center; border-top: 1px solid #1E293B;">
              <p style="margin: 0; color: #64748B; font-size: 11px; line-height: 16px;">
                If you did not request this verification code, you can safely ignore this email.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;
}

/**
 * Send 4-Digit OTP via Gmail SMTP, Resend, or Preview fallback if unconfigured
 */
export async function sendOtpEmail(
  email: string,
  code: string,
  institutionName?: string
): Promise<{ sent: boolean; deliveryMode: 'email' | 'preview'; error?: string }> {
  const normalizedEmail = email.toLowerCase().trim();
  const instName = institutionName || 'CampusConnect AI';
  const userName = extractNameFromEmail(normalizedEmail);
  const htmlContent = buildOtpHtml(code, userName, instName);

  // 1. Try Gmail SMTP if configured
  const transporter = createEmailTransporter();
  if (transporter) {
    try {
      const senderEmail = process.env.GMAIL_USER || process.env.EMAIL_USER;
      const info = await transporter.sendMail({
        from: `"CampusConnect AI" <${senderEmail}>`,
        to: normalizedEmail,
        subject: `${code} is your CampusConnect verification code`,
        text: `Your CampusConnect AI verification code is: ${code}. Valid for 5 minutes. Do not share this code.`,
        html: htmlContent
      });

      console.log(`[OTP Email Sent via Gmail SMTP] Recipient: ${normalizedEmail} | MessageId: ${info.messageId}`);
      return { sent: true, deliveryMode: 'email' };
    } catch (err: any) {
      console.error(`[OTP Gmail SMTP Error] Recipient: ${normalizedEmail}`, err);
      // If Resend is not available, fall back smoothly or report failure
      if (!process.env.RESEND_API_KEY) {
        return {
          sent: false,
          deliveryMode: 'email',
          error: err?.message || 'Failed to send OTP email via Gmail SMTP.'
        };
      }
    }
  }

  // 2. Try Resend if configured
  if (process.env.RESEND_API_KEY) {
    try {
      const resend = new Resend(process.env.RESEND_API_KEY);
      const fromAddress = process.env.RESEND_FROM_EMAIL || 'CampusConnect AI <onboarding@resend.dev>';
      const { error } = await resend.emails.send({
        from: fromAddress,
        to: [normalizedEmail],
        subject: `${code} is your CampusConnect verification code`,
        html: htmlContent
      });
      if (error) {
        console.error(`[OTP Resend Error] Recipient: ${normalizedEmail}`, error);
        return {
          sent: false,
          deliveryMode: 'email',
          error: error.message || 'Failed to send OTP email via Resend.'
        };
      }
      console.log(`[OTP Email Sent via Resend] Recipient: ${normalizedEmail}`);
      return { sent: true, deliveryMode: 'email' };
    } catch (err: any) {
      console.error(`[OTP Resend Exception] Recipient: ${normalizedEmail}`, err);
      return {
        sent: false,
        deliveryMode: 'email',
        error: err?.message || 'Failed to send OTP email via Resend.'
      };
    }
  }

  // 3. Preview / Sandbox mode when no SMTP or Resend credentials are configured
  console.info(`[OTP Preview Mode] Email delivery credentials not configured. Recipient: ${normalizedEmail}`);
  return {
    sent: true,
    deliveryMode: 'preview'
  };
}

/**
 * Handle Generate & Send OTP with Rate Limiting
 */
export async function requestOtp(
  email: string,
  _role: string = 'STUDENT'
): Promise<{
  success: boolean;
  message?: string;
  error?: string;
  deliveryMode?: 'email' | 'preview';
  previewOtp?: string;
}> {
  const normalizedEmail = email.toLowerCase().trim();
  const validation = validateCollegeEmail(normalizedEmail);

  if (!validation.isValid) {
    return {
      success: false,
      error: validation.errorMessage || 'Please enter a valid email address.'
    };
  }

  const now = Date.now();
  const existing = inMemoryOtpStore.get(normalizedEmail);

  // Rate Limiting: Max 5 requests per 10 minutes
  const RATE_LIMIT_WINDOW = 10 * 60 * 1000;
  const MAX_REQUESTS = 5;

  if (existing && now - existing.firstSentAt < RATE_LIMIT_WINDOW) {
    if (existing.sendCountInWindow >= MAX_REQUESTS) {
      const waitMinutes = Math.ceil((RATE_LIMIT_WINDOW - (now - existing.firstSentAt)) / 60000);
      return {
        success: false,
        error: `Too many code requests. Please wait ${waitMinutes} minute(s) before requesting another OTP.`
      };
    }
  }

  // Generate 4-digit code
  const code = generate4DigitCode();
  const codeHash = hashOtpCode(code, normalizedEmail);
  const expiresAt = now + 5 * 60 * 1000; // 5 minutes

  let sendCount = 1;
  let firstSent = now;
  if (existing && now - existing.firstSentAt < RATE_LIMIT_WINDOW) {
    sendCount = existing.sendCountInWindow + 1;
    firstSent = existing.firstSentAt;
  }

  inMemoryOtpStore.set(normalizedEmail, {
    email: normalizedEmail,
    codeHash,
    createdAt: now,
    expiresAt,
    attempts: 0,
    sendCountInWindow: sendCount,
    firstSentAt: firstSent
  });

  const sendResult = await sendOtpEmail(normalizedEmail, code, validation.institution?.name);

  if (!sendResult.sent) {
    return {
      success: false,
      error: sendResult.error || 'Could not deliver verification email. Please try again.'
    };
  }

  if (sendResult.deliveryMode === 'preview') {
    return {
      success: true,
      deliveryMode: 'preview',
      previewOtp: code,
      message: `Preview mode active: Use verification code ${code} for ${normalizedEmail} (configure GMAIL_USER & GMAIL_APP_PASSWORD in Secrets for live inbox delivery).`
    };
  }

  return {
    success: true,
    deliveryMode: 'email',
    message: `A 4-digit verification code has been sent to ${normalizedEmail}. Check your inbox (and spam folder).`
  };
}

/**
 * Verify 4-Digit OTP Code
 */
export async function verifyOtpCode(
  email: string,
  enteredCode: string
): Promise<{ success: boolean; error?: string; remainingAttempts?: number }> {
  const normalizedEmail = email.toLowerCase().trim();
  const cleanCode = enteredCode.trim().replace(/\D/g, '');

  if (cleanCode.length !== 4) {
    return {
      success: false,
      error: 'Please enter a valid 4-digit verification code.'
    };
  }

  const record = inMemoryOtpStore.get(normalizedEmail);

  if (!record) {
    return {
      success: false,
      error: 'No active verification code found for this email. Please request a new code.'
    };
  }

  const now = Date.now();

  if (now > record.expiresAt) {
    inMemoryOtpStore.delete(normalizedEmail);
    return {
      success: false,
      error: 'This verification code has expired. Please request a new one.'
    };
  }

  if (record.attempts >= 5) {
    inMemoryOtpStore.delete(normalizedEmail);
    return {
      success: false,
      error: 'Too many incorrect attempts. For security, this code has been invalidated. Please request a new one.'
    };
  }

  const enteredHash = hashOtpCode(cleanCode, normalizedEmail);

  if (enteredHash !== record.codeHash) {
    record.attempts += 1;
    const remaining = 5 - record.attempts;
    if (remaining <= 0) {
      inMemoryOtpStore.delete(normalizedEmail);
      return {
        success: false,
        error: 'Too many incorrect attempts. Please request a new code.'
      };
    }
    return {
      success: false,
      error: `Incorrect verification code. ${remaining} attempt(s) remaining.`,
      remainingAttempts: remaining
    };
  }

  inMemoryOtpStore.delete(normalizedEmail);

  return {
    success: true
  };
}
