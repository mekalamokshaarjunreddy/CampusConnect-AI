import express from "express";
import path from "path";
import fs from "fs";
import { execFileSync } from "child_process";
import dotenv from "dotenv";
import { initializeApp as initAdminApp, getApps as getAdminApps, getApp as getAdminApp } from "firebase-admin/app";
import { getAuth as getAdminAuth } from "firebase-admin/auth";
import { GoogleGenAI, Type, FunctionDeclaration } from "@google/genai";
import { createServer as createViteServer } from "vite";
import { requestOtp, verifyOtpCode } from "./server/otpService";
import {
  validateSignupServerSide,
  checkLoginLockout,
  recordLoginAttempt
} from "./server/securityService";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Firebase Admin SDK with projectId only (works without IAM for verifyIdToken)
let firebaseAdminAuth: ReturnType<typeof getAdminAuth> | null = null;
try {
  const configPath = path.join(process.cwd(), "firebase-applet-config.json");
  if (fs.existsSync(configPath)) {
    const fbConfig = JSON.parse(fs.readFileSync(configPath, "utf-8"));
    if (fbConfig?.projectId && fbConfig.projectId !== "remixed-project-id") {
      const adminApp = getAdminApps().length
        ? getAdminApp()
        : initAdminApp({ projectId: fbConfig.projectId });
      firebaseAdminAuth = getAdminAuth(adminApp);
    }
  }
} catch (err) {
  console.warn("[Firebase Admin Init Warning]", err);
}

async function verifyOptionalFirebaseToken(idToken: unknown, expectedEmail: string): Promise<{ valid: boolean; error?: string }> {
  if (!idToken || typeof idToken !== "string" || !firebaseAdminAuth) {
    return { valid: true };
  }
  try {
    const decoded = await firebaseAdminAuth.verifyIdToken(idToken);
    if (decoded.email && decoded.email.toLowerCase().trim() !== expectedEmail.toLowerCase().trim()) {
      return { valid: false, error: "Authenticated Google email mismatch." };
    }
    return { valid: true };
  } catch (err: any) {
    console.warn("[verifyIdToken Warning]", err?.message || err);
    return { valid: false, error: "Invalid or expired Google session token. Please sign in again." };
  }
}

// ============================================================================
// 4-Digit OTP Authentication Endpoints (Gmail SMTP / Resend + Preview Fallback)
// ============================================================================

app.post("/api/auth/send-otp", async (req, res) => {
  try {
    const { email, role, idToken } = req.body;
    if (!email || typeof email !== "string") {
      return res.status(400).json({ success: false, error: "Email address is required." });
    }
    const tokenCheck = await verifyOptionalFirebaseToken(idToken, email);
    if (!tokenCheck.valid) {
      return res.status(401).json({ success: false, error: tokenCheck.error });
    }
    const result = await requestOtp(email, role || "STUDENT");
    if (!result.success) {
      return res.status(400).json(result);
    }
    return res.json(result);
  } catch (error: any) {
    console.error("[API send-otp error]", error);
    return res.status(500).json({ success: false, error: error?.message || "Internal server error generating OTP." });
  }
});

app.post("/api/auth/resend-otp", async (req, res) => {
  try {
    const { email, role, idToken } = req.body;
    if (!email || typeof email !== "string") {
      return res.status(400).json({ success: false, error: "Email address is required." });
    }
    const tokenCheck = await verifyOptionalFirebaseToken(idToken, email);
    if (!tokenCheck.valid) {
      return res.status(401).json({ success: false, error: tokenCheck.error });
    }
    const result = await requestOtp(email, role || "STUDENT");
    if (!result.success) {
      return res.status(400).json(result);
    }
    return res.json(result);
  } catch (error: any) {
    console.error("[API resend-otp error]", error);
    return res.status(500).json({ success: false, error: error?.message || "Internal server error resending OTP." });
  }
});

app.post("/api/auth/verify-otp", async (req, res) => {
  try {
    const { email, code } = req.body;
    if (!email || !code || typeof email !== "string" || typeof code !== "string") {
      return res.status(400).json({ success: false, error: "Email and 4-digit verification code are required." });
    }
    const result = await verifyOtpCode(email, code);
    if (!result.success) {
      return res.status(400).json(result);
    }
    return res.json(result);
  } catch (error: any) {
    console.error("[API verify-otp error]", error);
    return res.status(500).json({ success: false, error: error?.message || "Internal server error verifying OTP." });
  }
});

// ============================================================================
// Git Repository ZIP Export Endpoint (Excludes secrets, node_modules, dist)
// ============================================================================

app.get("/api/export-repository", (req, res) => {
  try {
    const zipPath = "/tmp/campusconnect-repo.zip";
    const rootDir = process.cwd();

    const pyScript = `
import os, zipfile

root = ${JSON.stringify(rootDir)}
out_zip = ${JSON.stringify(zipPath)}
exclude_dirs = {"node_modules", "dist", "build", "coverage", "assets", ".vercel", "android", "ios"}

with zipfile.ZipFile(out_zip, "w", zipfile.ZIP_DEFLATED) as zf:
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames if d not in exclude_dirs]
        for fname in filenames:
            if fname.endswith(".tar.gz") or fname.endswith(".zip") or fname.endswith(".log") or fname == ".DS_Store":
                continue
            if fname.startswith(".env") and fname != ".env.example":
                continue
            full_path = os.path.join(dirpath, fname)
            rel_path = os.path.relpath(full_path, root)
            zf.write(full_path, os.path.join("campusconnect-app", rel_path))
`;

    execFileSync("python3", ["-c", pyScript], { timeout: 20000 });
    return res.download(zipPath, "campusconnect-repo.zip");
  } catch (error: any) {
    console.error("[API export-repository error]", error);
    return res.status(500).json({ success: false, error: "Unable to package repository archive." });
  }
});

// ============================================================================
// Server-Side Hardened Security Endpoints
// ============================================================================

// 1 & 2: Server-side Domain & Password Strength Pre-validation
app.post("/api/auth/validate-signup", (req, res) => {
  try {
    const { email, password } = req.body;
    const validation = validateSignupServerSide(email, password);
    if (!validation.isValid) {
      return res.status(400).json({ success: false, error: validation.error });
    }
    return res.json({ success: true, institution: validation.institution });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err?.message || "Validation failed." });
  }
});

// 3: Rate Limiting: Check if account is locked
app.post("/api/auth/check-lockout", (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, error: "Email is required." });
    }
    const check = checkLoginLockout(email);
    return res.json({ success: true, ...check });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err?.message || "Check failed." });
  }
});

// 3: Rate Limiting: Record login attempt & lockout on 5 failed attempts within 15 min
app.post("/api/auth/record-login", (req, res) => {
  try {
    const { email, success } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, error: "Email is required." });
    }
    const result = recordLoginAttempt(email, !!success);
    return res.json({ success: true, ...result });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err?.message || "Recording failed." });
  }
});

// 4: Server-Side Google Account Verification (Supports both institutional and personal Google accounts)
app.post("/api/auth/verify-google-account", async (req, res) => {
  try {
    const { email, idToken } = req.body;
    if (!email || typeof email !== "string") {
      return res.status(400).json({ success: false, error: "Email address is required." });
    }
    const cleanEmail = email.toLowerCase().trim();
    const tokenCheck = await verifyOptionalFirebaseToken(idToken, cleanEmail);
    if (!tokenCheck.valid) {
      return res.status(401).json({ success: false, error: tokenCheck.error });
    }
    const domain = cleanEmail.split("@")[1] || "vishnu.edu.in";
    return res.json({ success: true, email: cleanEmail, domain });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err?.message || "Verification failed." });
  }
});

// Initialize Gemini Client safely
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

// Function Declarations for Gemini Tool Calling
const addTimetableSlotDecl: FunctionDeclaration = {
  name: "add_timetable_slot",
  description: "Add a new class, lecture, or lab session to the user's timetable schedule.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      courseCode: { type: Type.STRING, description: "Course code e.g. CS-302, ECE-201, AI-101" },
      courseName: { type: Type.STRING, description: "Full course name e.g. Artificial Intelligence Lab" },
      instructorName: { type: Type.STRING, description: "Instructor or professor name" },
      dayOfWeek: { type: Type.STRING, description: "Day of week: Monday, Tuesday, Wednesday, Thursday, Friday, or Saturday" },
      startTime: { type: Type.STRING, description: "Start time string e.g. 10:00 or 02:00 PM" },
      endTime: { type: Type.STRING, description: "End time string e.g. 11:30 or 03:30 PM" },
      room: { type: Type.STRING, description: "Room or Lab number e.g. Room 302, Lab 4, Audi-1" },
      building: { type: Type.STRING, description: "Building name e.g. Science Block, Engineering Quad" },
      department: { type: Type.STRING, description: "Department e.g. Computer Science, Electronics" }
    },
    required: ["courseCode", "courseName", "dayOfWeek", "startTime", "endTime", "room"]
  }
};

const cancelClassDecl: FunctionDeclaration = {
  name: "cancel_or_update_class",
  description: "Cancel or toggle a class/lecture in the timetable.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      courseCodeOrName: { type: Type.STRING, description: "Course code or title to cancel e.g. CS-301 or Data Structures" },
      dayOfWeek: { type: Type.STRING, description: "Day of week if specified" },
      isCancelled: { type: Type.BOOLEAN, description: "true if cancelling class, false if resuming" },
      cancellationNotice: { type: Type.STRING, description: "Reason or notice message" }
    },
    required: ["courseCodeOrName", "isCancelled"]
  }
};

const postLostItemDecl: FunctionDeclaration = {
  name: "post_lost_item",
  description: "Report a lost or found item on campus to the Lost & Found portal.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      type: { type: Type.STRING, description: "LOST or FOUND" },
      title: { type: Type.STRING, description: "Short title e.g. Blue Milton Water Bottle, Black Dell Charger" },
      category: { type: Type.STRING, description: "Category: Electronics, ID/Cards, Books, Clothing, Keys, Accessories, or Other" },
      description: { type: Type.STRING, description: "Detailed description of item, color, identifying marks" },
      location: { type: Type.STRING, description: "Where item was lost or found e.g. Central Library 2nd Floor" },
      contactPhone: { type: Type.STRING, description: "Optional contact phone number or email" }
    },
    required: ["type", "title", "category", "description", "location"]
  }
};

const postBorrowItemDecl: FunctionDeclaration = {
  name: "post_borrow_item",
  description: "List a textbook, device, or equipment for peer borrowing/lending.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      type: { type: Type.STRING, description: "OFFER (lending) or REQUEST (asking to borrow)" },
      title: { type: Type.STRING, description: "Title e.g. Scientific Calculator FX-991EX, Lab Coat" },
      category: { type: Type.STRING, description: "Textbooks, Electronics, Lab Gear, Sports, or Miscellaneous" },
      description: { type: Type.STRING, description: "Brief item description and details" },
      duration: { type: Type.STRING, description: "e.g. 3 days, 1 week, Exam season" },
      condition: { type: Type.STRING, description: "Like New, Good, or Fair" }
    },
    required: ["type", "title", "category", "description", "duration"]
  }
};

const postAnnouncementDecl: FunctionDeclaration = {
  name: "post_announcement",
  description: "Publish an official campus bulletin announcement.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING, description: "Headline of announcement" },
      content: { type: Type.STRING, description: "Main text content" },
      category: { type: Type.STRING, description: "Academic, Event, Emergency, or General" }
    },
    required: ["title", "content", "category"]
  }
};

// Fallback Action Intent Parser
function parseFallbackActions(msg: string): any[] {
  const actions: any[] = [];
  const lower = msg.toLowerCase();

  // 1. Timetable addition
  if ((lower.includes('add') || lower.includes('schedule') || lower.includes('edit')) && (lower.includes('timetable') || lower.includes('class') || lower.includes('lab') || lower.includes('lecture') || lower.includes('slot'))) {
    // try to extract day
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const matchedDay = days.find(d => lower.includes(d.toLowerCase())) || 'Wednesday';
    
    // try to extract room
    const roomMatch = msg.match(/room\s*([a-z0-9\-]+)/i) || msg.match(/lab\s*([a-z0-9\-]+)/i);
    const room = roomMatch ? `Room ${roomMatch[1]}` : 'Room 302';

    // try to extract title
    const courseCodeMatch = msg.match(/([a-z]{2,4}\-?\d{3})/i);
    const courseCode = courseCodeMatch ? courseCodeMatch[1].toUpperCase() : 'CS-302';

    actions.push({
      type: 'ADD_TIMETABLE',
      title: 'Timetable Slot Added',
      details: `${courseCode} AI / Course Session on ${matchedDay} (${room})`,
      targetTab: 'timetable',
      data: {
        courseCode: courseCode,
        courseName: msg.length > 10 ? msg.slice(0, 40) : 'Interactive AI Session',
        instructorName: 'Faculty In-Charge',
        dayOfWeek: matchedDay,
        startTime: '14:00',
        endTime: '15:30',
        room: room,
        building: 'Academic Block',
        department: 'Computer Science'
      }
    });
  }

  // 2. Class Cancellation
  if (lower.includes('cancel') && (lower.includes('class') || lower.includes('lecture') || lower.includes('session') || lower.includes('cs') || lower.includes('lab'))) {
    const courseMatch = msg.match(/([a-z]{2,4}\-?\d{3})/i);
    const codeOrTitle = courseMatch ? courseMatch[1].toUpperCase() : 'CS-301';

    actions.push({
      type: 'CANCEL_CLASS',
      title: 'Class Cancelled',
      details: `${codeOrTitle} marked as CANCELLED for today`,
      targetTab: 'timetable',
      data: {
        courseCodeOrName: codeOrTitle,
        isCancelled: true,
        cancellationNotice: 'Cancelled via AI Chatbot command'
      }
    });
  }

  // 3. Lost & Found
  if (lower.includes('lost') || lower.includes('found')) {
    const isFound = lower.includes('found');
    const type = isFound ? 'FOUND' : 'LOST';
    
    let location = 'Central Campus';
    if (lower.includes('library')) location = 'Central Library';
    else if (lower.includes('canteen') || lower.includes('food')) location = 'Main Canteen';
    else if (lower.includes('lab')) location = 'Computer Lab';
    else if (lower.includes('hostel')) location = 'Student Hostel Block';

    const cleanTitle = msg.replace(/i lost|i found|my|a|the/gi, '').trim().slice(0, 35) || 'Campus Item';

    actions.push({
      type: 'POST_LOST_ITEM',
      title: `${isFound ? 'Found' : 'Lost'} Item Reported`,
      details: `${cleanTitle} (${location})`,
      targetTab: 'lostfound',
      data: {
        type: type,
        title: cleanTitle.charAt(0).toUpperCase() + cleanTitle.slice(1),
        category: lower.includes('phone') || lower.includes('charger') || lower.includes('laptop') || lower.includes('ear') || lower.includes('head') ? 'Electronics' : lower.includes('card') || lower.includes('id') ? 'ID/Cards' : 'Other',
        description: msg,
        location: location
      }
    });
  }

  // 4. Peer Borrow Item
  if (lower.includes('borrow') || lower.includes('lend') || lower.includes('calculator')) {
    actions.push({
      type: 'POST_GEAR_ITEM',
      title: 'Gear Exchange Item Posted',
      details: msg.slice(0, 40),
      targetTab: 'borrowlend',
      data: {
        type: lower.includes('need') || lower.includes('want') ? 'REQUEST' : 'OFFER',
        title: msg.slice(0, 30) || 'Peer Equipment',
        category: 'Electronics',
        description: msg,
        duration: '3 days',
        condition: 'Good'
      }
    });
  }

  return actions;
}

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    hasGeminiKey: !!process.env.GEMINI_API_KEY,
    timestamp: new Date().toISOString()
  });
});

// AI Chatbot endpoint (RAG Grounded Campus Assistant with full app knowledge & action execution)
app.post("/api/chat", async (req, res) => {
  try {
    const { message, institutionName, knowledgeBaseDocs, userRole, userName, fullAppContext } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    if (!ai) {
      // Intelligently parse actions if key is missing
      const fallbackActions = parseFallbackActions(message);
      let replyText = `Hi ${userName || 'Student'}! I've processed your campus request for **${institutionName || 'your university'}**.`;

      if (fallbackActions.length > 0) {
        replyText += `\n\n✅ **Action Executed:**\n` + fallbackActions.map(a => `• **${a.title}**: ${a.details}`).join('\n');
      } else {
        replyText += `\n\nI can perform real campus actions for you! Try asking:\n• *"Add AI Lab on Wednesday at 2 PM in Room 302"*\n• *"I lost my blue headphones at the central library"*\n• *"Cancel CS-301 Data Structures class for today"*`;
      }

      return res.json({
        reply: replyText,
        actions: fallbackActions,
        sources: ["CampusConnect Workspace Context"]
      });
    }

    // Format knowledge base context
    const docsContext = Array.isArray(knowledgeBaseDocs) && knowledgeBaseDocs.length > 0
      ? knowledgeBaseDocs.map((doc: any) => `[${doc.category}] ${doc.title}:\n${doc.content}`).join("\n\n")
      : "No extra custom uploaded documents.";

    // Format full application state context if available
    let liveStateContext = "";
    if (fullAppContext) {
      const { timetable, lostItems, borrowItems, shuttleRoutes, buildings, announcements } = fullAppContext;

      const timetableTxt = Array.isArray(timetable) && timetable.length > 0
        ? timetable.map((s: any) => `- ${s.courseCode} ${s.courseName || s.courseTitle} (${s.dayOfWeek} ${s.startTime}-${s.endTime}, Room ${s.room || s.roomNumber}, Instructor: ${s.instructorName || s.instructor}${s.isCancelled ? ' [CANCELLED]' : ''})`).join("\n")
        : "No active timetable slots.";

      const lostTxt = Array.isArray(lostItems) && lostItems.length > 0
        ? lostItems.map((i: any) => `- [${i.status}] ${i.title} (${i.category}) at ${i.location || i.locationLostOrFound}`).join("\n")
        : "No active lost & found items.";

      const borrowTxt = Array.isArray(borrowItems) && borrowItems.length > 0
        ? borrowItems.map((b: any) => `- [${b.status}] ${b.title} (${b.category}) offered/requested by ${b.ownerName}`).join("\n")
        : "No active gear listing.";

      const routesTxt = Array.isArray(shuttleRoutes) && shuttleRoutes.length > 0
        ? shuttleRoutes.map((r: any) => `- Shuttle Route ${r.routeName} (Frequency: ${r.frequencyMinutes} mins)`).join("\n")
        : "No active shuttle routes.";

      const buildingsTxt = Array.isArray(buildings) && buildings.length > 0
        ? buildings.map((b: any) => `- ${b.name} (${b.code}, Category: ${b.category})`).join("\n")
        : "No campus building data.";

      const announcementsTxt = Array.isArray(announcements) && announcements.length > 0
        ? announcements.map((a: any) => `- [${a.category}] ${a.title}: ${a.content}`).join("\n")
        : "No active bulletins.";

      liveStateContext = `
ACTIVE REAL-TIME CAMPUS SYSTEM DATA:
=== TIMETABLE & CLASSES ===
${timetableTxt}

=== LOST & FOUND REGISTRY ===
${lostTxt}

=== BORROW & LEND PEER GEAR ===
${borrowTxt}

=== SHUTTLE TRANSIT & ROUTES ===
${routesTxt}

=== CAMPUS MAP & BUILDINGS ===
${buildingsTxt}

=== BULLETIN ANNOUNCEMENTS ===
${announcementsTxt}
`;
    }

    const systemInstruction = `You are CampusConnect AI, the omniscient campus operating system AI for ${institutionName || 'the university'}.
User Context: Name: ${userName || 'User'}, Role: ${userRole || 'STUDENT'}.

You have TOTAL KNOWLEDGE and direct access to execute actions in the campus app using Function Calling:
1. 'add_timetable_slot': Call this if the user asks to add or schedule a new class, lecture, or lab.
2. 'cancel_or_update_class': Call this if the user asks to cancel a class or update its status.
3. 'post_lost_item': Call this if the user reports a lost or found item.
4. 'post_borrow_item': Call this if the user wants to offer or request peer equipment for borrowing.
5. 'post_announcement': Call this if the user wants to publish a campus bulletin.

${liveStateContext}

Official Knowledge Base Documents:
${docsContext}

STRICT RESPONSE STYLE REQUIREMENTS:
- BE DIRECT AND EXTREMELY CONCISE.
- If a function call tool is triggered, confirm clearly what action was executed in a friendly bullet point.
- Eliminate filler sentences ("Hello! I would be happy to help you with that").
- Keep total response under 120-150 words.
- Use clean formatting with bold key terms for high legibility.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: message,
      config: {
        systemInstruction,
        temperature: 0.3,
        tools: [{
          functionDeclarations: [
            addTimetableSlotDecl,
            cancelClassDecl,
            postLostItemDecl,
            postBorrowItemDecl,
            postAnnouncementDecl
          ]
        }]
      }
    });

    const actions: any[] = [];
    if (response.functionCalls && response.functionCalls.length > 0) {
      for (const call of response.functionCalls) {
        if (call.name === 'add_timetable_slot') {
          const args = call.args as any;
          actions.push({
            type: 'ADD_TIMETABLE',
            title: 'Timetable Slot Added',
            details: `${args.courseCode || 'CLASS'} - ${args.courseName || 'Lecture'} on ${args.dayOfWeek || 'Wednesday'} (${args.startTime || '14:00'} - ${args.endTime || '15:30'}, ${args.room || 'Room 302'})`,
            targetTab: 'timetable',
            data: args
          });
        } else if (call.name === 'cancel_or_update_class') {
          const args = call.args as any;
          actions.push({
            type: 'CANCEL_CLASS',
            title: args.isCancelled ? 'Class Cancelled' : 'Class Resumed',
            details: `${args.courseCodeOrName}: ${args.isCancelled ? 'Marked as CANCELLED' : 'Marked as ACTIVE'}`,
            targetTab: 'timetable',
            data: args
          });
        } else if (call.name === 'post_lost_item') {
          const args = call.args as any;
          actions.push({
            type: 'POST_LOST_ITEM',
            title: `${args.type === 'FOUND' ? 'Found' : 'Lost'} Item Reported`,
            details: `${args.title} (${args.category || 'Item'}) at ${args.location || 'Campus'}`,
            targetTab: 'lostfound',
            data: args
          });
        } else if (call.name === 'post_borrow_item') {
          const args = call.args as any;
          actions.push({
            type: 'POST_GEAR_ITEM',
            title: `Gear Exchange Item Posted`,
            details: `${args.title} (${args.category || 'Gear'}) - ${args.duration || 'Flexible'}`,
            targetTab: 'borrowlend',
            data: args
          });
        } else if (call.name === 'post_announcement') {
          const args = call.args as any;
          actions.push({
            type: 'POST_ANNOUNCEMENT',
            title: 'Bulletin Announcement Posted',
            details: `${args.title}`,
            targetTab: 'dashboard',
            data: args
          });
        }
      }
    }

    // If no function call was generated by Gemini but user prompt matches intent, run fallback intent parser
    if (actions.length === 0) {
      const fallbacks = parseFallbackActions(message);
      actions.push(...fallbacks);
    }

    let replyText = response.text || "";
    if (!replyText && actions.length > 0) {
      replyText = `I've executed your request!\n\n` + actions.map(a => `• **${a.title}**: ${a.details}`).join('\n');
    } else if (!replyText) {
      replyText = "I have processed your campus request. Check your active workspace tabs for live updates.";
    }

    res.json({
      reply: replyText,
      actions,
      sources: Array.isArray(knowledgeBaseDocs) ? knowledgeBaseDocs.map((d: any) => d.title) : ["CampusConnect Automation Engine"]
    });

  } catch (error: any) {
    console.error("Gemini Chat Error:", error);
    
    // In case of error, still try fallback parsing
    const fallbackActions = parseFallbackActions(req.body.message || '');
    let replyText = `I processed your request using local campus automation.`;
    if (fallbackActions.length > 0) {
      replyText += `\n\n✅ **Action Executed:**\n` + fallbackActions.map(a => `• **${a.title}**: ${a.details}`).join('\n');
    }

    res.json({
      reply: replyText,
      actions: fallbackActions,
      sources: ["CampusConnect Local Automation"]
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
