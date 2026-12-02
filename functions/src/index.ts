import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import * as nodemailer from 'nodemailer';
import * as crypto from 'crypto';

if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();
const OTP_HASH_SALT = process.env.OTP_SALT || 'campusconnect_otp_secure_salt_2026';

function hashOtpCode(code: string, email: string): string {
  return crypto
    .createHash('sha256')
    .update(`${email.toLowerCase().trim()}:${code}:${OTP_HASH_SALT}`)
    .digest('hex');
}

function generate4DigitCode(): string {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

function createEmailTransporter() {
  const gmailUser = process.env.GMAIL_USER || functions.config().gmail?.user;
  const gmailPass = process.env.GMAIL_APP_PASSWORD || functions.config().gmail?.pass;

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

/**
 * Cloud Function: sendOtp
 * Generates 4-digit code, hashes it, saves in Firestore `otp_codes`, sends email via Gmail SMTP
 */
export const sendOtp = functions.https.onCall(async (data, context) => {
  const { email, institutionName } = data;
  if (!email || typeof email !== 'string') {
    throw new functions.https.HttpsError('invalid-argument', 'Valid email address is required.');
  }

  const normalizedEmail = email.toLowerCase().trim();
  const now = Date.now();
  const otpDocRef = db.collection('otp_codes').doc(normalizedEmail);
  const existingDoc = await otpDocRef.get();

  // Rate Limiting: Max 3 requests per 10 minutes
  const RATE_LIMIT_WINDOW = 10 * 60 * 1000;
  if (existingDoc.exists) {
    const existing = existingDoc.data()!;
    if (now - (existing.firstSentAt || 0) < RATE_LIMIT_WINDOW) {
      if ((existing.sendCountInWindow || 0) >= 3) {
        throw new functions.https.HttpsError('resource-exhausted', 'Rate limit reached. Max 3 OTPs per 10 minutes.');
      }
    }
  }

  const code = generate4DigitCode();
  const codeHash = hashOtpCode(code, normalizedEmail);
  const expiresAt = now + 5 * 60 * 1000; // 5 minutes

  let sendCount = 1;
  let firstSent = now;
  if (existingDoc.exists) {
    const existing = existingDoc.data()!;
    if (now - (existing.firstSentAt || 0) < RATE_LIMIT_WINDOW) {
      sendCount = (existing.sendCountInWindow || 1) + 1;
      firstSent = existing.firstSentAt || now;
    }
  }

  await otpDocRef.set({
    email: normalizedEmail,
    codeHash,
    createdAt: now,
    expiresAt,
    attempts: 0,
    sendCountInWindow: sendCount,
    firstSentAt: firstSent
  });

  const transporter = createEmailTransporter();
  if (transporter) {
    await transporter.sendMail({
      from: `"CampusConnect AI" <${process.env.GMAIL_USER || functions.config().gmail?.user}>`,
      to: normalizedEmail,
      subject: `${code} is your CampusConnect verification code`,
      html: `<div style="font-family: sans-serif; padding: 20px; background: #0f172a; color: white; border-radius: 12px;">
        <h2>${institutionName || 'CampusConnect'} Verification</h2>
        <p>Your 4-digit verification code is:</p>
        <h1 style="letter-spacing: 8px; color: #f59e0b; background: #020617; padding: 16px; text-align: center; border-radius: 8px;">${code}</h1>
        <p style="color: #94a3b8; font-size: 12px;">Valid for 5 minutes. Max 5 attempts. Never share this code.</p>
      </div>`
    });
  }

  return { success: true, message: `Verification code sent to ${normalizedEmail}` };
});

/**
 * Cloud Function: verifyOtp
 * Verifies 4-digit code in Firestore, checks expiry & attempts, creates custom auth token
 */
export const verifyOtp = functions.https.onCall(async (data, context) => {
  const { email, code } = data;
  if (!email || !code) {
    throw new functions.https.HttpsError('invalid-argument', 'Email and 4-digit code are required.');
  }

  const normalizedEmail = email.toLowerCase().trim();
  const cleanCode = String(code).trim().replace(/\D/g, '');
  const otpDocRef = db.collection('otp_codes').doc(normalizedEmail);
  const otpDoc = await otpDocRef.get();

  if (!otpDoc.exists) {
    throw new functions.https.HttpsError('not-found', 'No active verification code found.');
  }

  const record = otpDoc.data()!;
  const now = Date.now();

  if (now > record.expiresAt) {
    await otpDocRef.delete();
    throw new functions.https.HttpsError('deadline-exceeded', 'Verification code expired.');
  }

  if (record.attempts >= 5) {
    await otpDocRef.delete();
    throw new functions.https.HttpsError('resource-exhausted', 'Too many attempts. Request a new code.');
  }

  const enteredHash = hashOtpCode(cleanCode, normalizedEmail);
  if (enteredHash !== record.codeHash) {
    const updatedAttempts = (record.attempts || 0) + 1;
    if (updatedAttempts >= 5) {
      await otpDocRef.delete();
      throw new functions.https.HttpsError('permission-denied', 'Too many incorrect attempts.');
    }
    await otpDocRef.update({ attempts: updatedAttempts });
    throw new functions.https.HttpsError('permission-denied', `Incorrect code. ${5 - updatedAttempts} attempts left.`);
  }

  // Success: Delete OTP doc
  await otpDocRef.delete();

  // Create Firebase Custom Token for client signInWithCustomToken
  const customToken = await admin.auth().createCustomToken(normalizedEmail, {
    email: normalizedEmail,
    role: data.role || 'STUDENT'
  });

  return { success: true, customToken };
});
