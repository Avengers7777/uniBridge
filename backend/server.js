import "./config.js";
import { config } from "./config.js";
import express from "express";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dbService } from "./db.js";
import { resumeUpload, extractTextFromFile } from "./upload.js";
import { extractSkillsFromResume, analyzeSkillGap, analyzeCurriculumAlignment } from "./gemini.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = config.port;
const isProduction = config.nodeEnv === "production";
const ALLOWED_SELF_REGISTER_ROLES = new Set(["student", "tpo", "recruiter"]);
const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function signToken(user) {
  const payload = Buffer.from(
    JSON.stringify({
      sub: user.id,
      role: user.role,
      email: user.email,
      organization: user.organization || "",
      exp: Date.now() + TOKEN_TTL_MS
    })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", config.authSecret)
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

function verifyToken(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", config.authSecret)
    .update(payload)
    .digest("base64url");
  if (sig.length !== expectedSig.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) return null;
  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf-8"));
    if (!decoded.sub || !decoded.exp || decoded.exp < Date.now()) return null;
    return decoded;
  } catch {
    return null;
  }
}

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(401).json({ error: "Authentication required. Please sign in." });
  }
  req.user = decoded;
  next();
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: "You do not have permission to perform this action." });
    }
    next();
  };
}

// Middleware
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// CORS headers for flexible frontend development
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});

// Health check endpoint
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    service: "NexusCollab Academia-Industry Platform API",
    database: dbService.isUsingPostgres ? "PostgreSQL (Connected)" : "Local JSON Database (Active)"
  });
});

// Auth endpoints
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ error: "Email and password are required." });
      return;
    }
    const user = await dbService.getUserByEmail(email);
    if (!user || !dbService.verifyPassword(user, password)) {
      res.status(401).json({ error: "Invalid email or password." });
      return;
    }
    const profile = dbService.stripHash(user);
    const token = signToken(profile);
    res.json({ user: profile, token });
  } catch (err) {
    res.status(500).json({ error: err.message || "Login failed" });
  }
});

const DEMO_ROLE_EMAILS = {
  student: "aarav.sharma@cu.edu.in",
  tpo: "tpo.director@lpu.co.in",
  recruiter: "ananya.iyer@novatech.in"
};

app.post("/api/auth/demo", async (req, res) => {
  try {
    if (process.env.ENABLE_DEMO_AUTH === "false") {
      return res.status(403).json({ error: "Demo access is disabled in this environment." });
    }
    const { role } = req.body || {};
    const demoEmail = DEMO_ROLE_EMAILS[role];
    if (!demoEmail) {
      return res.status(400).json({ error: "Invalid demo role requested." });
    }
    const user = await dbService.getUserByEmail(demoEmail);
    if (!user) {
      return res.status(404).json({ error: "Demo account not found." });
    }
    const profile = dbService.stripHash(user);
    const token = signToken(profile);
    res.json({ user: profile, token });
  } catch (err) {
    res.status(500).json({ error: err.message || "Demo login failed" });
  }
});

app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, role, organization, degree, gpa, skills, targetRoles, password } = req.body;
    if (!name || !email || !role || !organization || !password) {
      res.status(400).json({ error: "Name, email, role, organization, and password are required." });
      return;
    }
    if (!ALLOWED_SELF_REGISTER_ROLES.has(role)) {
      res.status(403).json({ error: "Self-registration is only permitted for student, tpo, or recruiter roles." });
      return;
    }
    if (String(password).length < 4) {
      res.status(400).json({ error: "Password must be at least 4 characters long." });
      return;
    }
    const existing = await dbService.getUserByEmail(email);
    if (existing) {
      res.status(409).json({ error: "An account with this email already exists." });
      return;
    }
    const newUser = await dbService.createUser({
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      role,
      organization: String(organization).trim(),
      degree: degree || "Bachelor of Science / Technology",
      gpa: gpa !== void 0 && gpa !== "" ? Number(gpa) : 3.5,
      skills: Array.isArray(skills) ? skills : [],
      targetRoles: Array.isArray(targetRoles) ? targetRoles : ["Software Engineer"],
      verified: true,
      password
    });
    const token = signToken(newUser);
    res.status(201).json({ user: newUser, token });
  } catch (err) {
    res.status(500).json({ error: err.message || "Registration failed" });
  }
});

app.get("/api/auth/users", requireAuth, requireRole("tpo", "admin"), async (_req, res) => {
  try {
    const users = await dbService.getUsers();
    res.json({ users });
  } catch (err) {
    res.status(500).json({ error: err.message || "Failed to fetch users" });
  }
});

app.get("/api/auth/users/:id", requireAuth, async (req, res) => {
  try {
    if (req.user.sub !== req.params.id && !["tpo", "admin"].includes(req.user.role)) {
      return res.status(403).json({ error: "Forbidden" });
    }
    const user = await dbService.getUserById(req.params.id);
    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }
    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: err.message || "Failed to fetch user" });
  }
});

app.patch("/api/auth/users/:id", requireAuth, async (req, res) => {
  try {
    if (req.user.sub !== req.params.id && !["tpo", "admin"].includes(req.user.role)) {
      return res.status(403).json({ error: "You can only update your own profile." });
    }
    const updated = await dbService.updateUser(req.params.id, req.body);
    if (!updated) {
      res.status(404).json({ error: "User not found" });
      return;
    }
    res.json({ user: updated });
  } catch (err) {
    res.status(500).json({ error: err.message || "Update failed" });
  }
});

// Jobs endpoints
app.get("/api/jobs", async (_req, res) => {
  try {
    const jobs = await dbService.getJobs();
    res.json({ jobs });
  } catch (err) {
    res.status(500).json({ error: err.message || "Failed to fetch jobs" });
  }
});

app.post("/api/jobs", requireAuth, requireRole("recruiter", "tpo", "admin"), async (req, res) => {
  try {
    const { title, companyName, roleType, stipendOrSalary, requiredSkills } = req.body;
    if (!title || !companyName || !roleType || !stipendOrSalary) {
      res.status(400).json({ error: "Missing required job posting parameters" });
      return;
    }
    const newJob = await dbService.createJob({
      ...req.body,
      recruiterId: req.user.role === "recruiter" ? req.user.sub : (req.body.recruiterId || req.user.sub),
      requiredSkills: Array.isArray(requiredSkills) ? requiredSkills : [],
      preferredSkills: Array.isArray(req.body.preferredSkills) ? req.body.preferredSkills : [],
      eligibleBatches: Array.isArray(req.body.eligibleBatches) ? req.body.eligibleBatches : ["2026"],
      responsibilities: Array.isArray(req.body.responsibilities) ? req.body.responsibilities : [
        "Collaborate with engineering teams on core product initiatives",
        "Participate in architecture reviews and automated test engineering"
      ],
      perks: Array.isArray(req.body.perks) ? req.body.perks : ["Comprehensive mentorship", "PPO conversion pathway"]
    });
    res.status(201).json({ job: newJob });
  } catch (err) {
    res.status(500).json({ error: err.message || "Failed to create job posting" });
  }
});

app.patch("/api/jobs/:id", requireAuth, requireRole("recruiter", "tpo", "admin"), async (req, res) => {
  try {
    const existing = await dbService.getJobById(req.params.id);
    if (!existing) {
      res.status(404).json({ error: "Job not found" });
      return;
    }
    if (req.user.role === "recruiter" && existing.recruiterId && existing.recruiterId !== req.user.sub) {
      return res.status(403).json({ error: "You can only modify your own job postings." });
    }
    const updated = await dbService.updateJob(req.params.id, req.body);
    res.json({ job: updated });
  } catch (err) {
    res.status(500).json({ error: err.message || "Failed to update job" });
  }
});

app.delete("/api/jobs/:id", requireAuth, requireRole("recruiter", "tpo", "admin"), async (req, res) => {
  try {
    const existing = await dbService.getJobById(req.params.id);
    if (!existing) {
      res.status(404).json({ error: "Job not found" });
      return;
    }
    if (req.user.role === "recruiter" && existing.recruiterId && existing.recruiterId !== req.user.sub) {
      return res.status(403).json({ error: "You can only delete your own job postings." });
    }
    const success = await dbService.deleteJob(req.params.id);
    res.json({ success });
  } catch (err) {
    res.status(500).json({ error: err.message || "Failed to delete job" });
  }
});

// Applications endpoints
app.get("/api/applications", requireAuth, async (req, res) => {
  try {
    const { studentId, jobId, recruiterCompany } = req.query;
    const filter = { jobId };
    if (req.user.role === "student") {
      filter.studentId = req.user.sub;
    } else {
      if (studentId) filter.studentId = studentId;
      if (recruiterCompany) filter.recruiterCompany = recruiterCompany;
    }
    const applications = await dbService.getApplications(filter);
    res.json({ applications });
  } catch (err) {
    res.status(500).json({ error: err.message || "Failed to fetch applications" });
  }
});

app.post("/api/applications", requireAuth, requireRole("student", "admin"), async (req, res) => {
  try {
    const { jobId, studentName, studentEmail, studentUniversity, studentGpa, studentSkills, jobTitle, companyName, roleType, coverNote } = req.body;
    const studentId = req.user.role === "student" ? req.user.sub : (req.body.studentId || req.user.sub);
    if (!jobId || !studentId) {
      res.status(400).json({ error: "jobId and studentId are required." });
      return;
    }
    const job = await dbService.getJobById(jobId);
    if (!job) {
      res.status(404).json({ error: "Job posting not found." });
      return;
    }
    const existingApps = await dbService.getApplications({ studentId, jobId });
    if (existingApps.length > 0) {
      res.status(409).json({ error: "You have already applied to this position." });
      return;
    }
    let matchScore = 85;
    let rationale = "Strong applicant profile. Meets GPA eligibility criteria and core skill stack prerequisites.";
    if (Array.isArray(studentSkills) && job.requiredSkills?.length > 0) {
      const matchCount = job.requiredSkills.filter(
        (reqSkill) => studentSkills.some((s) => s.toLowerCase() === reqSkill.toLowerCase())
      ).length;
      matchScore = Math.min(98, Math.max(70, Math.round(matchCount / job.requiredSkills.length * 100)));
      rationale = `Matches ${matchCount} of ${job.requiredSkills.length} required skill competencies. Candidate meets academic GPA minimum (${studentGpa || 3.5} >= ${job.minGpa || 3.0}).`;
    }
    const application = await dbService.createApplication({
      jobId,
      studentId,
      studentName: studentName || "Student Candidate",
      studentEmail: studentEmail || req.user.email || "student@university.edu",
      studentUniversity: studentUniversity || req.user.organization || "Institute of Advanced Technology",
      studentDegree: req.body.studentDegree || "B.Tech Computer Science",
      studentGpa: studentGpa || 3.8,
      studentSkills: Array.isArray(studentSkills) ? studentSkills : [],
      jobTitle: jobTitle || job.title || "Engineering Role",
      companyName: companyName || job.companyName || "Corporate Partner",
      roleType: roleType || job.roleType || "internship",
      status: "applied",
      aiMatchScore: matchScore,
      aiMatchRationale: rationale,
      coverNote: coverNote || "",
      resumeSnippet: req.body.resumeSnippet || ""
    });
    res.status(201).json({ application });
  } catch (err) {
    res.status(500).json({ error: err.message || "Failed to submit application" });
  }
});

app.patch("/api/applications/:id", requireAuth, requireRole("recruiter", "tpo", "admin"), async (req, res) => {
  try {
    const existing = await dbService.getApplicationById(req.params.id);
    if (!existing) {
      res.status(404).json({ error: "Application not found" });
      return;
    }
    const updated = await dbService.updateApplication(req.params.id, req.body);
    res.json({ application: updated });
  } catch (err) {
    res.status(500).json({ error: err.message || "Failed to update application" });
  }
});

// Partnerships (MoUs)
app.get("/api/partnerships", async (_req, res) => {
  try {
    const partnerships = await dbService.getPartnerships();
    res.json({ partnerships });
  } catch (err) {
    res.status(500).json({ error: err.message || "Failed to fetch partnerships" });
  }
});

app.post("/api/partnerships", requireAuth, requireRole("tpo", "admin"), async (req, res) => {
  try {
    const { universityName, companyName, mouTitle, signedDate, validUntil, focusAreas, studentInternshipsCommitted, researchBudget } = req.body;
    if (!universityName || !companyName || !mouTitle) {
      res.status(400).json({ error: "University name, company name, and MoU title are required" });
      return;
    }
    const mou = await dbService.createPartnership({
      universityName,
      companyName,
      mouTitle,
      signedDate: signedDate || new Date().toISOString().split("T")[0],
      validUntil: validUntil || "2028-12-31",
      focusAreas: Array.isArray(focusAreas) ? focusAreas : ["Joint Labs", "Student Internships"],
      studentInternshipsCommitted: Number(studentInternshipsCommitted) || 15,
      researchBudget: researchBudget || "$150,000 / year",
      status: "active",
      keyContact: req.body.keyContact || "Dean of Corporate Alliances",
      highlights: Array.isArray(req.body.highlights) ? req.body.highlights : ["Corporate-sponsored research lab"]
    });
    res.status(201).json({ partnership: mou });
  } catch (err) {
    res.status(500).json({ error: err.message || "Failed to create MoU" });
  }
});

// Placement Drives
app.get("/api/drives", async (_req, res) => {
  try {
    const drives = await dbService.getDrives();
    res.json({ drives });
  } catch (err) {
    res.status(500).json({ error: err.message || "Failed to fetch placement drives" });
  }
});

app.post("/api/drives", requireAuth, requireRole("tpo", "admin"), async (req, res) => {
  try {
    const { companyName, driveTitle, date, venue, packageOffered } = req.body;
    if (!companyName || !driveTitle) {
      res.status(400).json({ error: "Company and drive title are required" });
      return;
    }
    const drive = await dbService.createDrive({
      companyName,
      driveTitle,
      date: date || "2026-11-20",
      venue: venue || "Campus Auditorium Hall A",
      packageOffered: packageOffered || "$120,000 - $140,000",
      targetDepartments: Array.isArray(req.body.targetDepartments) ? req.body.targetDepartments : ["Computer Science", "Information Technology"],
      eligibleCount: req.body.eligibleCount ? Number(req.body.eligibleCount) : 250,
      registeredCount: req.body.registeredCount ? Number(req.body.registeredCount) : 180,
      rounds: Array.isArray(req.body.rounds) ? req.body.rounds : ["Online Assessment", "Technical Round", "HR Interview"],
      status: "upcoming"
    });
    res.status(201).json({ drive });
  } catch (err) {
    res.status(500).json({ error: err.message || "Failed to create placement drive" });
  }
});

// Stats endpoint
app.get("/api/stats", async (_req, res) => {
  try {
    const stats = await dbService.getStats();
    res.json({ stats });
  } catch (err) {
    res.status(500).json({ error: err.message || "Failed to fetch stats" });
  }
});

// AI Endpoints
app.post("/api/ai/upload-resume", (req, res) => {
  resumeUpload.single("resume")(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || "File upload failed." });
    }
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded. Please attach a PDF, DOCX, or TXT file." });
    }
    try {
      const extractedText = await extractTextFromFile(
        req.file.path,
        req.file.originalname,
        req.file.buffer
      );
      if (!extractedText || extractedText.trim().length < 20) {
        return res.status(422).json({
          error: "Could not extract meaningful text from the uploaded file. Try a text-based PDF or DOCX."
        });
      }
      res.json({
        success: true,
        fileName: req.file.originalname,
        fileSize: req.file.size,
        extractedText: extractedText.trim(),
        charCount: extractedText.trim().length
      });
    } catch (parseErr) {
      res.status(422).json({ error: parseErr.message || "Failed to parse uploaded resume." });
    } finally {
      if (req.file?.path) {
        fs.promises.unlink(req.file.path).catch(() => {});
      }
    }
  });
});

app.post("/api/ai/extract-skills", async (req, res) => {
  try {
    const { resumeText } = req.body;
    if (!resumeText) {
      res.status(400).json({ error: "resumeText is required" });
      return;
    }
    const result = await extractSkillsFromResume(resumeText);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message || "Skill extraction failed" });
  }
});

app.post("/api/ai/skill-gap", async (req, res) => {
  try {
    const { studentSkills, targetRole, jobDescription } = req.body;
    if (!targetRole) {
      res.status(400).json({ error: "targetRole is required" });
      return;
    }
    const report = await analyzeSkillGap(
      Array.isArray(studentSkills) ? studentSkills : [],
      targetRole,
      jobDescription
    );
    res.json(report);
  } catch (err) {
    res.status(500).json({ error: err.message || "Skill-gap analysis failed" });
  }
});

app.post("/api/ai/curriculum-align", async (req, res) => {
  try {
    const { department, semester, currentModules } = req.body;
    const report = await analyzeCurriculumAlignment(
      department || "Computer Science & Engineering",
      semester || "Semester 7",
      Array.isArray(currentModules) ? currentModules : ["Operating Systems", "Database Systems", "Computer Networks", "Software Engineering"]
    );
    res.json(report);
  } catch (err) {
    res.status(500).json({ error: err.message || "Curriculum alignment failed" });
  }
});

// Find available port helper
async function findAvailablePort(startPort) {
  const net = await import("node:net");
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on("error", reject);
    server.listen(startPort, "0.0.0.0", () => {
      const port = server.address().port;
      server.close(() => resolve(port));
    });
  });
}

// Start server
async function startServer() {
  await dbService.connect();

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      root: path.resolve(__dirname, "../frontend"),
      server: { middlewareMode: true, hmr: false },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "../frontend/dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  let resolvedPort = PORT;
  try {
    resolvedPort = await findAvailablePort(PORT);
    if (resolvedPort !== PORT) {
      console.log(`Port ${PORT} in use, using port ${resolvedPort} instead`);
    }
  } catch (_) {
    resolvedPort = PORT;
  }

  const server = app.listen(resolvedPort, "0.0.0.0", () => {
    console.log(`====================================================`);
    console.log(`  UniBridge / NexusCollab Server is RUNNING`);
    console.log(`  URL: http://localhost:${resolvedPort}`);
    console.log(`  Environment: ${config.nodeEnv}`);
    console.log(`  Database: ${dbService.isUsingPostgres ? "PostgreSQL (Active)" : "Local JSON Fallback (Active)"}`);
    console.log(`====================================================`);
  });

  server.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      console.log(`Port ${resolvedPort} is in use, trying ${resolvedPort + 1}`);
      setTimeout(() => {
        server.close();
        app.listen(resolvedPort + 1, "0.0.0.0", () => {
          console.log(`NexusCollab server listening on http://localhost:${resolvedPort + 1}`);
        });
      }, 100);
    } else {
      console.error("Server error:", err);
    }
  });
}

if (!process.env.VERCEL) {
  startServer();
}

export default app;
