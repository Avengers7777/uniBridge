import "./config.js";
import { config } from "./config.js";
import { Pool } from "pg";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
function hashPassword(password) {
  return crypto.createHash("sha256").update(password + "_nexus_salt_2026").digest("hex");
}

const DATA_DIR = path.resolve(import.meta.dirname, "data");
const SEED_FILE = path.join(DATA_DIR, "portal-database.json");

const USER_JSONB_COLS = new Set(["skills", "targetRoles"]);
const USER_UPDATABLE_COLS = {
  name: "name",
  organization: "organization",
  department: "department",
  title: "title",
  degree: "degree",
  gpa: "gpa",
  graduationYear: "graduationYear",
  phone: "phone",
  linkedin: "linkedin",
  github: "github",
  bio: "bio",
  avatar: "avatar",
  skills: "skills",
  targetRoles: "targetRoles",
  resumeText: "resumeText",
  placementStatus: "placementStatus",
  internshipStatus: "internshipStatus",
  verified: "verified"
};

const JOB_JSONB_COLS = new Set(["requiredSkills", "preferredSkills", "eligibleBatches", "responsibilities", "perks"]);
const JOB_UPDATABLE_COLS = {
  title: "title",
  roleType: "roleType",
  department: "department",
  location: "location",
  workMode: "workMode",
  stipendOrSalary: "stipendOrSalary",
  duration: "duration",
  requiredSkills: "requiredSkills",
  preferredSkills: "preferredSkills",
  minGpa: "minGpa",
  eligibleBatches: "eligibleBatches",
  deadline: "deadline",
  openings: "openings",
  description: "description",
  responsibilities: "responsibilities",
  perks: "perks",
  status: "status"
};

const APP_JSONB_COLS = new Set(["studentSkills"]);
const APP_UPDATABLE_COLS = {
  status: "status",
  aiMatchScore: "aiMatchScore",
  aiMatchRationale: "aiMatchRationale",
  coverNote: "coverNote",
  interviewDate: "interviewDate",
  interviewTime: "interviewTime",
  interviewMode: "interviewMode",
  notes: "notes"
};

function mapUser(row) {
  if (!row) return void 0;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    organization: row.organization,
    department: row.department,
    title: row.title,
    degree: row.degree,
    gpa: row.gpa,
    graduationYear: row.graduationYear ?? row.graduationyear,
    phone: row.phone,
    linkedin: row.linkedin,
    github: row.github,
    bio: row.bio,
    verified: row.verified,
    passwordHash: row.passwordHash ?? row.passwordhash,
    studentId: row.studentId ?? row.studentid,
    rollNumber: row.rollNumber ?? row.rollnumber,
    registrationNumber: row.registrationNumber ?? row.registrationnumber,
    dateOfBirth: row.dateOfBirth ?? row.dateofbirth,
    gender: row.gender,
    address: row.address,
    currentYear: row.currentYear ?? row.currentyear,
    currentSemester: row.currentSemester ?? row.currentsemester,
    section: row.section,
    admissionYear: row.admissionYear ?? row.admissionyear,
    batch: row.batch,
    enrollmentDate: row.enrollmentDate ?? row.enrollmentdate,
    academicStatus: row.academicStatus ?? row.academicstatus,
    guardianName: row.guardianName ?? row.guardianname,
    guardianRelationship: row.guardianRelationship ?? row.guardianrelationship,
    guardianPhone: row.guardianPhone ?? row.guardianphone,
    guardianEmail: row.guardianEmail ?? row.guardianemail,
    attendance: row.attendance,
    placementStatus: row.placementStatus ?? row.placementstatus,
    internshipStatus: row.internshipStatus ?? row.internshipstatus,
    demoData: row.demoData ?? row.demodata,
    avatar: row.avatar,
    skills: Array.isArray(row.skills) ? row.skills : [],
    targetRoles: Array.isArray(row.targetRoles ?? row.targetroles) ? (row.targetRoles ?? row.targetroles) : [],
    resumeText: row.resumeText ?? row.resumetext
  };
}

function mapJob(row) {
  if (!row) return void 0;
  return {
    id: row.id,
    recruiterId: row.recruiterId ?? row.recruiterid,
    companyName: row.companyName ?? row.companyname,
    companyLogo: row.companyLogo ?? row.companylogo,
    title: row.title,
    roleType: row.roleType ?? row.roletype,
    department: row.department,
    location: row.location,
    workMode: row.workMode ?? row.workmode,
    stipendOrSalary: row.stipendOrSalary ?? row.stipendorsalary,
    duration: row.duration,
    requiredSkills: Array.isArray(row.requiredSkills ?? row.requiredskills) ? (row.requiredSkills ?? row.requiredskills) : [],
    preferredSkills: Array.isArray(row.preferredSkills ?? row.preferredskills) ? (row.preferredSkills ?? row.preferredskills) : [],
    minGpa: row.minGpa ?? row.mingpa,
    eligibleBatches: Array.isArray(row.eligibleBatches ?? row.eligiblebatches) ? (row.eligibleBatches ?? row.eligiblebatches) : [],
    deadline: row.deadline,
    openings: row.openings,
    applicantsCount: row.applicantsCount ?? row.applicantscount ?? 0,
    description: row.description,
    responsibilities: Array.isArray(row.responsibilities) ? row.responsibilities : [],
    perks: Array.isArray(row.perks) ? row.perks : [],
    status: row.status,
    createdAt: row.createdAt ?? row.createdat
  };
}

function mapApplication(row) {
  if (!row) return void 0;
  return {
    id: row.id,
    jobId: row.jobId ?? row.jobid,
    studentId: row.studentId ?? row.studentid,
    studentName: row.studentName ?? row.studentname,
    studentEmail: row.studentEmail ?? row.studentemail,
    studentUniversity: row.studentUniversity ?? row.studentuniversity,
    studentDegree: row.studentDegree ?? row.studentdegree,
    studentGpa: row.studentGpa ?? row.studentgpa,
    studentSkills: Array.isArray(row.studentSkills ?? row.studentskills) ? (row.studentSkills ?? row.studentskills) : [],
    jobTitle: row.jobTitle ?? row.jobtitle,
    companyName: row.companyName ?? row.companyname,
    roleType: row.roleType ?? row.roletype,
    appliedDate: row.appliedDate ?? row.applieddate,
    status: row.status,
    aiMatchScore: row.aiMatchScore ?? row.aimatchscore,
    aiMatchRationale: row.aiMatchRationale ?? row.aimatchrationale,
    coverNote: row.coverNote ?? row.covernote,
    resumeSnippet: row.resumeSnippet ?? row.resumesnippet,
    interviewDate: row.interviewDate ?? row.interviewdate,
    interviewTime: row.interviewTime ?? row.interviewtime,
    interviewMode: row.interviewMode ?? row.interviewmode,
    notes: row.notes
  };
}

function mapPartnership(row) {
  if (!row) return void 0;
  return {
    id: row.id,
    universityName: row.universityName ?? row.universityname,
    companyName: row.companyName ?? row.companyname,
    mouTitle: row.mouTitle ?? row.moutitle,
    signedDate: row.signedDate ?? row.signeddate,
    validUntil: row.validUntil ?? row.validuntil,
    focusAreas: Array.isArray(row.focusAreas ?? row.focusareas) ? (row.focusAreas ?? row.focusareas) : [],
    studentInternshipsCommitted: row.studentInternshipsCommitted ?? row.studentinternshipscommitted,
    researchBudget: row.researchBudget ?? row.researchbudget,
    status: row.status,
    keyContact: row.keyContact ?? row.keycontact,
    highlights: Array.isArray(row.highlights) ? row.highlights : []
  };
}

function mapDrive(row) {
  if (!row) return void 0;
  return {
    id: row.id,
    companyName: row.companyName ?? row.companyname,
    driveTitle: row.driveTitle ?? row.drivetitle,
    date: row.date,
    targetDepartments: Array.isArray(row.targetDepartments ?? row.targetdepartments) ? (row.targetDepartments ?? row.targetdepartments) : [],
    eligibleCount: row.eligibleCount ?? row.eligiblecount,
    registeredCount: row.registeredCount ?? row.registeredcount,
    rounds: Array.isArray(row.rounds) ? row.rounds : [],
    venue: row.venue,
    status: row.status,
    packageOffered: row.packageOffered ?? row.packageoffered
  };
}

function mapStats(row) {
  if (!row) return {};
  return {
    id: row.id,
    totalStudentsRegistered: row.totalStudentsRegistered ?? row.totalstudentsregistered,
    placementPercentage: row.placementPercentage ?? row.placementpercentage,
    avgPackageLPA: row.avgPackageLPA ?? row.avgpackagelpa,
    highestPackageLPA: row.highestPackageLPA ?? row.highestpackagelpa,
    activeHiringPartners: row.activeHiringPartners ?? row.activehiringpartners,
    totalOffersExtended: row.totalOffersExtended ?? row.totaloffersextended,
    totalActiveMoUs: row.totalActiveMoUs ?? row.totalactivemous,
    internshipsCompleted: row.internshipsCompleted ?? row.internshipscompleted
  };
}

class DatabaseService {
  pool = null;
  connected = false;
  connectPromise = null;
  isUsingPostgres = false;
  localData = {
    users: [],
    jobs: [],
    applications: [],
    partnerships: [],
    drives: [],
    stats: {}
  };

  constructor() {
    this.loadLocalData();
  }

  loadLocalData() {
    try {
      if (fs.existsSync(SEED_FILE)) {
        const raw = fs.readFileSync(SEED_FILE, "utf-8");
        const parsed = JSON.parse(raw);
        this.localData = {
          users: (parsed.users || []).map((u) => ({
            ...u,
            passwordHash: u.passwordHash || hashPassword("demo123")
          })),
          jobs: parsed.jobs || [],
          applications: parsed.applications || [],
          partnerships: parsed.partnerships || [],
          drives: parsed.drives || [],
          stats: parsed.stats || {}
        };
      }
    } catch (err) {
      console.warn("Failed to load local JSON seed file:", err.message);
    }
  }

  saveLocalUser(user) {
    const existingIdx = this.localData.users.findIndex((u) => u.id === user.id || u.email === user.email);
    if (existingIdx >= 0) {
      this.localData.users[existingIdx] = { ...this.localData.users[existingIdx], ...user };
    } else {
      this.localData.users.push(user);
    }
  }

  async connect() {
    if (this.connected && this.pool) return this.pool;
    if (this.connectPromise) return this.connectPromise;

    this.connectPromise = this._doConnect();
    try {
      return await this.connectPromise;
    } finally {
      this.connectPromise = null;
    }
  }

  async _doConnect() {
    if (this.connected && this.pool) return this.pool;

    const databaseUrl = config.databaseUrl || process.env.DATABASE_URL;
    if (!databaseUrl) {
      console.log("ℹ️ No DATABASE_URL specified. Running with local JSON database.");
      this.isUsingPostgres = false;
      this.connected = true;
      return null;
    }

    const isRemote = databaseUrl.includes("neon.tech") || databaseUrl.includes("sslmode=require");

    try {
      this.pool = new Pool({
        connectionString: databaseUrl,
        ssl: isRemote ? { rejectUnauthorized: false } : false,
        connectionTimeoutMillis: 7000,
        idleTimeoutMillis: 30000
      });

      this.pool.on("error", (err) => {
        console.warn("⚠️ Unexpected PostgreSQL pool error:", err.message);
      });

      // Test connection
      const client = await this.pool.connect();
      client.release();

      this.isUsingPostgres = true;
      this.connected = true;
      console.log(" Connected to PostgreSQL database successfully.");

      await this.initSchema();
      await this.seedIfEmpty();
      return this.pool;
    } catch (err) {
      console.warn("⚠️ PostgreSQL connection failed:", err.message);
      console.log("ℹ️ Falling back to local JSON database (backend/data/portal-database.json).");
      if (this.pool) {
        await this.pool.end().catch(() => { });
        this.pool = null;
      }
      this.isUsingPostgres = false;
      this.connected = true;
      return null;
    }
  }

  async initSchema() {
    if (!this.isUsingPostgres || !this.pool) return;
    const client = await this.pool.connect();
    try {
      await client.query(`
        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          name TEXT,
          email TEXT UNIQUE,
          role TEXT,
          organization TEXT,
          department TEXT,
          title TEXT,
          degree TEXT,
          gpa REAL,
          graduationYear INTEGER,
          phone TEXT,
          linkedin TEXT,
          github TEXT,
          bio TEXT,
          verified BOOLEAN DEFAULT false,
          passwordHash TEXT,
          studentId TEXT,
          rollNumber TEXT,
          registrationNumber TEXT,
          dateOfBirth TEXT,
          gender TEXT,
          address TEXT,
          currentYear TEXT,
          currentSemester TEXT,
          section TEXT,
          admissionYear INTEGER,
          batch TEXT,
          enrollmentDate TEXT,
          academicStatus TEXT,
          guardianName TEXT,
          guardianRelationship TEXT,
          guardianPhone TEXT,
          guardianEmail TEXT,
          attendance INTEGER,
          placementStatus TEXT,
          internshipStatus TEXT,
          demoData BOOLEAN DEFAULT false,
          avatar TEXT,
          skills JSONB DEFAULT '[]',
          targetRoles JSONB DEFAULT '[]',
          resumeText TEXT
        );

        CREATE TABLE IF NOT EXISTS jobs (
          id TEXT PRIMARY KEY,
          recruiterId TEXT,
          companyName TEXT,
          companyLogo TEXT,
          title TEXT,
          roleType TEXT,
          department TEXT,
          location TEXT,
          workMode TEXT,
          stipendOrSalary TEXT,
          duration TEXT,
          requiredSkills JSONB DEFAULT '[]',
          preferredSkills JSONB DEFAULT '[]',
          minGpa REAL,
          eligibleBatches JSONB DEFAULT '[]',
          deadline TEXT,
          openings INTEGER,
          applicantsCount INTEGER DEFAULT 0,
          description TEXT,
          responsibilities JSONB DEFAULT '[]',
          perks JSONB DEFAULT '[]',
          status TEXT,
          createdAt TEXT
        );

        CREATE TABLE IF NOT EXISTS applications (
          id TEXT PRIMARY KEY,
          jobId TEXT,
          studentId TEXT,
          studentName TEXT,
          studentEmail TEXT,
          studentUniversity TEXT,
          studentDegree TEXT,
          studentGpa REAL,
          studentSkills JSONB DEFAULT '[]',
          jobTitle TEXT,
          companyName TEXT,
          roleType TEXT,
          appliedDate TEXT,
          status TEXT,
          aiMatchScore INTEGER,
          aiMatchRationale TEXT,
          coverNote TEXT,
          resumeSnippet TEXT,
          interviewDate TEXT,
          interviewTime TEXT,
          interviewMode TEXT,
          notes TEXT
        );

        CREATE TABLE IF NOT EXISTS partnerships (
          id TEXT PRIMARY KEY,
          universityName TEXT,
          companyName TEXT,
          mouTitle TEXT,
          signedDate TEXT,
          validUntil TEXT,
          focusAreas JSONB DEFAULT '[]',
          studentInternshipsCommitted INTEGER,
          researchBudget TEXT,
          status TEXT,
          keyContact TEXT,
          highlights JSONB DEFAULT '[]'
        );

        CREATE TABLE IF NOT EXISTS drives (
          id TEXT PRIMARY KEY,
          companyName TEXT,
          driveTitle TEXT,
          date TEXT,
          targetDepartments JSONB DEFAULT '[]',
          eligibleCount INTEGER,
          registeredCount INTEGER,
          rounds JSONB DEFAULT '[]',
          venue TEXT,
          status TEXT,
          packageOffered TEXT
        );

        CREATE TABLE IF NOT EXISTS stats (
          id TEXT PRIMARY KEY DEFAULT 'stats_001',
          totalStudentsRegistered INTEGER,
          placementPercentage REAL,
          avgPackageLPA REAL,
          highestPackageLPA REAL,
          activeHiringPartners INTEGER,
          totalOffersExtended INTEGER,
          totalActiveMoUs INTEGER,
          internshipsCompleted INTEGER
        );
      `);
    } finally {
      client.release();
    }
  }

  async seedIfEmpty() {
    if (!this.isUsingPostgres || !this.pool) return;

    try {
      const { rowCount } = await this.pool.query("SELECT 1 FROM users LIMIT 1");
      if (rowCount > 0) return;

      const seed = this.localData;

      for (const u of seed.users || []) {
        await this.pool.query(
          `INSERT INTO users (id, name, email, role, organization, department, title, degree, gpa, graduationYear, phone, linkedin, github, bio, verified, passwordHash, studentId, rollNumber, registrationNumber, dateOfBirth, gender, address, currentYear, currentSemester, section, admissionYear, batch, enrollmentDate, academicStatus, guardianName, guardianRelationship, guardianPhone, guardianEmail, attendance, placementStatus, internshipStatus, demoData, avatar, skills, targetRoles, resumeText)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28,$29,$30,$31,$32,$33,$34,$35,$36,$37,$38,$39::jsonb,$40::jsonb,$41)
           ON CONFLICT (id) DO NOTHING`,
          [
            u.id, u.name, u.email, u.role, u.organization, u.department, u.title, u.degree,
            u.gpa, u.graduationYear, u.phone, u.linkedin, u.github, u.bio, u.verified ?? false,
            u.passwordHash || hashPassword("demo123"), u.studentId, u.rollNumber,
            u.registrationNumber, u.dateOfBirth, u.gender, u.address, u.currentYear,
            u.currentSemester, u.section, u.admissionYear, u.batch, u.enrollmentDate,
            u.academicStatus, u.guardianName, u.guardianRelationship, u.guardianPhone,
            u.guardianEmail, u.attendance, u.placementStatus, u.internshipStatus,
            u.demoData ?? false, u.avatar, JSON.stringify(u.skills || []),
            JSON.stringify(u.targetRoles || []), u.resumeText
          ]
        );
      }

      for (const j of seed.jobs || []) {
        await this.pool.query(
          `INSERT INTO jobs (id, recruiterId, companyName, companyLogo, title, roleType, department, location, workMode, stipendOrSalary, duration, requiredSkills, preferredSkills, minGpa, eligibleBatches, deadline, openings, applicantsCount, description, responsibilities, perks, status, createdAt)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::jsonb,$13::jsonb,$14,$15::jsonb,$16,$17,$18,$19,$20::jsonb,$21::jsonb,$22,$23)
           ON CONFLICT (id) DO NOTHING`,
          [
            j.id, j.recruiterId, j.companyName, j.companyLogo, j.title, j.roleType, j.department,
            j.location, j.workMode, j.stipendOrSalary, j.duration, JSON.stringify(j.requiredSkills || []),
            JSON.stringify(j.preferredSkills || []), j.minGpa, JSON.stringify(j.eligibleBatches || ["2026"]),
            j.deadline, j.openings, j.applicantsCount || 0, j.description,
            JSON.stringify(j.responsibilities || []), JSON.stringify(j.perks || []),
            j.status, j.createdAt || new Date().toISOString()
          ]
        );
      }

      for (const a of seed.applications || []) {
        await this.pool.query(
          `INSERT INTO applications (id, jobId, studentId, studentName, studentEmail, studentUniversity, studentDegree, studentGpa, studentSkills, jobTitle, companyName, roleType, appliedDate, status, aiMatchScore, aiMatchRationale, coverNote, resumeSnippet, interviewDate, interviewTime, interviewMode, notes)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22)
           ON CONFLICT (id) DO NOTHING`,
          [
            a.id, a.jobId, a.studentId, a.studentName, a.studentEmail, a.studentUniversity,
            a.studentDegree, a.studentGpa, JSON.stringify(a.studentSkills || []), a.jobTitle,
            a.companyName, a.roleType, a.appliedDate, a.status, a.aiMatchScore,
            a.aiMatchRationale, a.coverNote, a.resumeSnippet, a.interviewDate,
            a.interviewTime, a.interviewMode, a.notes
          ]
        );
      }

      for (const p of seed.partnerships || []) {
        await this.pool.query(
          `INSERT INTO partnerships (id, universityName, companyName, mouTitle, signedDate, validUntil, focusAreas, studentInternshipsCommitted, researchBudget, status, keyContact, highlights)
           VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9,$10,$11,$12::jsonb)
           ON CONFLICT (id) DO NOTHING`,
          [
            p.id, p.universityName, p.companyName, p.mouTitle, p.signedDate, p.validUntil,
            JSON.stringify(p.focusAreas || []), p.studentInternshipsCommitted, p.researchBudget,
            p.status, p.keyContact, JSON.stringify(p.highlights || [])
          ]
        );
      }

      for (const d of seed.drives || []) {
        await this.pool.query(
          `INSERT INTO drives (id, companyName, driveTitle, date, targetDepartments, eligibleCount, registeredCount, rounds, venue, status, packageOffered)
           VALUES ($1,$2,$3,$4,$5::jsonb,$6,$7,$8::jsonb,$9,$10,$11)
           ON CONFLICT (id) DO NOTHING`,
          [
            d.id, d.companyName, d.driveTitle, d.date, JSON.stringify(d.targetDepartments || []),
            d.eligibleCount, d.registeredCount, JSON.stringify(d.rounds || []), d.venue,
            d.status, d.packageOffered
          ]
        );
      }

      if (seed.stats) {
        await this.pool.query(
          `INSERT INTO stats (id, totalStudentsRegistered, placementPercentage, avgPackageLPA, highestPackageLPA, activeHiringPartners, totalOffersExtended, totalActiveMoUs, internshipsCompleted)
           VALUES ('stats_001',$1,$2,$3,$4,$5,$6,$7,$8)
           ON CONFLICT (id) DO UPDATE SET
            totalStudentsRegistered = EXCLUDED.totalStudentsRegistered,
            placementPercentage = EXCLUDED.placementPercentage,
            avgPackageLPA = EXCLUDED.avgPackageLPA,
            highestPackageLPA = EXCLUDED.highestPackageLPA,
            activeHiringPartners = EXCLUDED.activeHiringPartners,
            totalOffersExtended = EXCLUDED.totalOffersExtended,
            totalActiveMoUs = EXCLUDED.totalActiveMoUs,
            internshipsCompleted = EXCLUDED.internshipsCompleted`,
          [
            seed.stats.totalStudentsRegistered, seed.stats.placementPercentage,
            seed.stats.avgPackageLPA, seed.stats.highestPackageLPA,
            seed.stats.activeHiringPartners, seed.stats.totalOffersExtended,
            seed.stats.totalActiveMoUs, seed.stats.internshipsCompleted
          ]
        );
      }

      console.log(" Seed data initialized in PostgreSQL.");
    } catch (err) {
      console.warn("⚠️ PostgreSQL seed error:", err.message);
    }
  }

  async close() {
    if (this.pool) {
      await this.pool.end();
    }
    this.connected = false;
    this.isUsingPostgres = false;
  }

  stripHash(user) {
    if (!user) return void 0;
    const { passwordHash: _h1, passwordhash: _h2, ...rest } = user;
    return rest;
  }

  async getUsers() {
    await this.connect();
    if (this.isUsingPostgres && this.pool) {
      try {
        const { rows } = await this.pool.query("SELECT * FROM users");
        return rows.map((u) => this.stripHash(mapUser(u)));
      } catch (err) {
        console.warn("Postgres getUsers failed, using local data:", err.message);
      }
    }
    return this.localData.users.map((u) => this.stripHash(u));
  }

  async getUserById(id) {
    await this.connect();
    if (this.isUsingPostgres && this.pool) {
      try {
        const { rows } = await this.pool.query("SELECT * FROM users WHERE id = $1", [id]);
        if (rows[0]) return this.stripHash(mapUser(rows[0]));
        return void 0;
      } catch (err) {
        console.warn("Postgres getUserById failed, using local data:", err.message);
      }
    }
    const user = this.localData.users.find((u) => u.id === id);
    return user ? this.stripHash(user) : void 0;
  }

  async getUserByEmail(email) {
    await this.connect();
    const normalized = (email || "").toLowerCase();
    if (this.isUsingPostgres && this.pool) {
      try {
        const { rows } = await this.pool.query("SELECT * FROM users WHERE LOWER(email) = $1", [normalized]);
        if (rows[0]) return mapUser(rows[0]);
        return void 0;
      } catch (err) {
        console.warn("Postgres getUserByEmail failed, using local data:", err.message);
      }
    }
    return this.localData.users.find((u) => (u.email || "").toLowerCase() === normalized);
  }

  async createUser(user) {
    await this.connect();
    const id = `usr_${user.role || "student"}_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const passwordHash = hashPassword(user.password || "demo123");
    const { password: _, ...profileData } = user;
    const newUser = {
      ...profileData,
      id,
      passwordHash,
      verified: user.verified ?? true,
      skills: Array.isArray(user.skills) ? user.skills : [],
      targetRoles: Array.isArray(user.targetRoles) ? user.targetRoles : ["Software Engineer"]
    };

    if (this.isUsingPostgres && this.pool) {
      try {
        await this.pool.query(
          `INSERT INTO users (id, name, email, role, organization, department, title, degree, gpa, graduationYear, phone, linkedin, github, bio, verified, passwordHash, studentId, rollNumber, registrationNumber, dateOfBirth, gender, address, currentYear, currentSemester, section, admissionYear, batch, enrollmentDate, academicStatus, guardianName, guardianRelationship, guardianPhone, guardianEmail, attendance, placementStatus, internshipStatus, demoData, avatar, skills, targetRoles, resumeText)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28,$29,$30,$31,$32,$33,$34,$35,$36,$37,$38,$39::jsonb,$40::jsonb,$41)`,
          [
            newUser.id, newUser.name, newUser.email, newUser.role, newUser.organization,
            newUser.department, newUser.title, newUser.degree, newUser.gpa, newUser.graduationYear,
            newUser.phone, newUser.linkedin, newUser.github, newUser.bio, newUser.verified,
            newUser.passwordHash, newUser.studentId, newUser.rollNumber, newUser.registrationNumber,
            newUser.dateOfBirth, newUser.gender, newUser.address, newUser.currentYear,
            newUser.currentSemester, newUser.section, newUser.admissionYear, newUser.batch,
            newUser.enrollmentDate, newUser.academicStatus, newUser.guardianName,
            newUser.guardianRelationship, newUser.guardianPhone, newUser.guardianEmail,
            newUser.attendance, newUser.placementStatus, newUser.internshipStatus,
            newUser.demoData || false, newUser.avatar, JSON.stringify(newUser.skills),
            JSON.stringify(newUser.targetRoles), newUser.resumeText
          ]
        );
      } catch (err) {
        console.warn("Postgres createUser error, adding to local fallback:", err.message);
      }
    }
    this.saveLocalUser(newUser);
    return this.stripHash(newUser);
  }

  async updateUser(id, updates) {
    await this.connect();
    const safeUpdates = {};
    for (const [k, v] of Object.entries(updates || {})) {
      if (USER_UPDATABLE_COLS[k] && v !== void 0) {
        safeUpdates[k] = v;
      }
    }
    const localIdx = this.localData.users.findIndex((u) => u.id === id);
    if (this.isUsingPostgres && this.pool) {
      try {
        const current = await this.pool.query("SELECT * FROM users WHERE id = $1", [id]);
        if (current.rows[0]) {
          const cur = mapUser(current.rows[0]);
          const updated = { ...cur, ...safeUpdates, id: cur.id, role: cur.role, email: cur.email };
          const keys = Object.keys(safeUpdates);
          if (keys.length > 0) {
            const setClause = keys.map((k, i) => {
              const col = USER_UPDATABLE_COLS[k];
              return USER_JSONB_COLS.has(k) ? `${col} = $${i + 2}::jsonb` : `${col} = $${i + 2}`;
            }).join(", ");
            const values = keys.map((k) => {
              const v = safeUpdates[k];
              if (USER_JSONB_COLS.has(k) || Array.isArray(v)) return JSON.stringify(v);
              return v;
            });
            await this.pool.query(`UPDATE users SET ${setClause} WHERE id = $1`, [id, ...values]);
          }
          if (localIdx >= 0) this.localData.users[localIdx] = { ...this.localData.users[localIdx], ...safeUpdates };
          return this.stripHash(updated);
        }
        return null;
      } catch (err) {
        console.warn("Postgres updateUser failed, updating local data:", err.message);
      }
    }

    if (localIdx >= 0) {
      this.localData.users[localIdx] = { ...this.localData.users[localIdx], ...safeUpdates };
      return this.stripHash(this.localData.users[localIdx]);
    }
    return null;
  }

  verifyPassword(user, plainText) {
    if (!user || !plainText) return false;
    const storedHash = user.passwordHash || user.passwordhash;
    if (!storedHash) return false;
    return storedHash === hashPassword(plainText);
  }

  async getJobs() {
    await this.connect();
    if (this.isUsingPostgres && this.pool) {
      try {
        const { rows } = await this.pool.query("SELECT * FROM jobs ORDER BY createdAt DESC");
        return rows.map(mapJob);
      } catch (err) {
        console.warn("Postgres getJobs failed, using local data:", err.message);
      }
    }
    return this.localData.jobs;
  }

  async getJobById(id) {
    await this.connect();
    if (this.isUsingPostgres && this.pool) {
      try {
        const { rows } = await this.pool.query("SELECT * FROM jobs WHERE id = $1", [id]);
        if (rows[0]) return mapJob(rows[0]);
        return void 0;
      } catch (err) {
        console.warn("Postgres getJobById failed, using local data:", err.message);
      }
    }
    return this.localData.jobs.find((j) => j.id === id);
  }

  async createJob(jobData) {
    await this.connect();
    const newJob = {
      ...jobData,
      id: `job_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      applicantsCount: 0,
      createdAt: new Date().toISOString()
    };

    if (this.isUsingPostgres && this.pool) {
      try {
        await this.pool.query(
          `INSERT INTO jobs (id, recruiterId, companyName, companyLogo, title, roleType, department, location, workMode, stipendOrSalary, duration, requiredSkills, preferredSkills, minGpa, eligibleBatches, deadline, openings, applicantsCount, description, responsibilities, perks, status, createdAt)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::jsonb,$13::jsonb,$14,$15::jsonb,$16,$17,$18,$19,$20::jsonb,$21::jsonb,$22,$23)`,
          [
            newJob.id, newJob.recruiterId, newJob.companyName, newJob.companyLogo,
            newJob.title, newJob.roleType, newJob.department, newJob.location,
            newJob.workMode, newJob.stipendOrSalary, newJob.duration,
            JSON.stringify(newJob.requiredSkills || []), JSON.stringify(newJob.preferredSkills || []),
            newJob.minGpa, JSON.stringify(newJob.eligibleBatches || ["2026"]),
            newJob.deadline, newJob.openings, newJob.applicantsCount, newJob.description,
            JSON.stringify(newJob.responsibilities || []), JSON.stringify(newJob.perks || []),
            newJob.status, newJob.createdAt
          ]
        );
      } catch (err) {
        console.warn("Postgres createJob error, saving to local fallback:", err.message);
      }
    }

    this.localData.jobs.unshift(newJob);
    return newJob;
  }

  async updateJob(id, updates) {
    await this.connect();
    const safeUpdates = {};
    for (const [k, v] of Object.entries(updates || {})) {
      if (JOB_UPDATABLE_COLS[k] && v !== void 0) {
        safeUpdates[k] = v;
      }
    }
    const localIdx = this.localData.jobs.findIndex((j) => j.id === id);
    if (this.isUsingPostgres && this.pool) {
      try {
        const existing = await this.pool.query("SELECT * FROM jobs WHERE id = $1", [id]);
        if (existing.rows[0]) {
          const cur = mapJob(existing.rows[0]);
          const updated = { ...cur, ...safeUpdates };
          const keys = Object.keys(safeUpdates);
          if (keys.length > 0) {
            const setClause = keys.map((k, i) => {
              const col = JOB_UPDATABLE_COLS[k];
              return JOB_JSONB_COLS.has(k) ? `${col} = $${i + 2}::jsonb` : `${col} = $${i + 2}`;
            }).join(", ");
            const values = keys.map((k) => {
              const v = safeUpdates[k];
              if (JOB_JSONB_COLS.has(k) || Array.isArray(v)) return JSON.stringify(v);
              return v;
            });
            await this.pool.query(`UPDATE jobs SET ${setClause} WHERE id = $1`, [id, ...values]);
          }
          if (localIdx >= 0) this.localData.jobs[localIdx] = { ...this.localData.jobs[localIdx], ...safeUpdates };
          return updated;
        }
        return null;
      } catch (err) {
        console.warn("Postgres updateJob failed, updating local data:", err.message);
      }
    }

    if (localIdx >= 0) {
      this.localData.jobs[localIdx] = { ...this.localData.jobs[localIdx], ...safeUpdates };
      return this.localData.jobs[localIdx];
    }
    return null;
  }

  async deleteJob(id) {
    await this.connect();
    let deleted = false;
    if (this.isUsingPostgres && this.pool) {
      try {
        const result = await this.pool.query("DELETE FROM jobs WHERE id = $1", [id]);
        deleted = (result.rowCount || 0) > 0;
      } catch (err) {
        console.warn("Postgres deleteJob failed:", err.message);
      }
    }
    const idx = this.localData.jobs.findIndex((j) => j.id === id);
    if (idx >= 0) {
      this.localData.jobs.splice(idx, 1);
      deleted = true;
    }
    return deleted;
  }

  async getApplications(filter) {
    await this.connect();
    if (this.isUsingPostgres && this.pool) {
      try {
        const query = [];
        const values = [];
        let i = 1;
        if (filter?.studentId) { query.push(`studentId = $${i++}`); values.push(filter.studentId); }
        if (filter?.jobId) { query.push(`jobId = $${i++}`); values.push(filter.jobId); }
        if (filter?.recruiterCompany) { query.push(`companyName ILIKE $${i++}`); values.push(`%${filter.recruiterCompany}%`); }
        const where = query.length ? `WHERE ${query.join(" AND ")}` : "";
        const { rows } = await this.pool.query(`SELECT * FROM applications ${where} ORDER BY appliedDate DESC`, values);
        return rows.map(mapApplication);
      } catch (err) {
        console.warn("Postgres getApplications failed, using local data:", err.message);
      }
    }

    return this.localData.applications.filter((a) => {
      if (filter?.studentId && a.studentId !== filter.studentId) return false;
      if (filter?.jobId && a.jobId !== filter.jobId) return false;
      if (filter?.recruiterCompany && !a.companyName?.toLowerCase().includes(filter.recruiterCompany.toLowerCase())) return false;
      return true;
    });
  }

  async getApplicationById(id) {
    await this.connect();
    if (this.isUsingPostgres && this.pool) {
      try {
        const { rows } = await this.pool.query("SELECT * FROM applications WHERE id = $1", [id]);
        if (rows[0]) return mapApplication(rows[0]);
        return void 0;
      } catch (err) {
        console.warn("Postgres getApplicationById failed, using local data:", err.message);
      }
    }
    return this.localData.applications.find((a) => a.id === id);
  }

  async createApplication(appData) {
    await this.connect();
    const existing = await this.getApplications({ studentId: appData.studentId, jobId: appData.jobId });
    if (existing.length > 0) return existing[0];

    const newApp = {
      ...appData,
      id: `app_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      appliedDate: new Date().toISOString()
    };

    if (this.isUsingPostgres && this.pool) {
      const client = await this.pool.connect();
      try {
        await client.query("BEGIN");
        const dup = await client.query(
          "SELECT * FROM applications WHERE studentId = $1 AND jobId = $2 LIMIT 1",
          [appData.studentId, appData.jobId]
        );
        if (dup.rows[0]) {
          await client.query("ROLLBACK");
          return mapApplication(dup.rows[0]);
        }
        await client.query(
          `INSERT INTO applications (id, jobId, studentId, studentName, studentEmail, studentUniversity, studentDegree, studentGpa, studentSkills, jobTitle, companyName, roleType, appliedDate, status, aiMatchScore, aiMatchRationale, coverNote, resumeSnippet, interviewDate, interviewTime, interviewMode, notes)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22)`,
          [
            newApp.id, newApp.jobId, newApp.studentId, newApp.studentName, newApp.studentEmail,
            newApp.studentUniversity, newApp.studentDegree, newApp.studentGpa,
            JSON.stringify(newApp.studentSkills || []), newApp.jobTitle, newApp.companyName,
            newApp.roleType, newApp.appliedDate, newApp.status, newApp.aiMatchScore,
            newApp.aiMatchRationale, newApp.coverNote, newApp.resumeSnippet,
            newApp.interviewDate, newApp.interviewTime, newApp.interviewMode, newApp.notes
          ]
        );
        await client.query("UPDATE jobs SET applicantsCount = COALESCE(applicantsCount, 0) + 1 WHERE id = $1", [appData.jobId]);
        await client.query("COMMIT");
      } catch (err) {
        await client.query("ROLLBACK").catch(() => { });
        console.warn("Postgres createApplication failed, saving to local data:", err.message);
      } finally {
        client.release();
      }
    }

    this.localData.applications.unshift(newApp);
    const job = this.localData.jobs.find((j) => j.id === appData.jobId);
    if (job) job.applicantsCount = (job.applicantsCount || 0) + 1;
    return newApp;
  }

  async updateApplication(id, updates) {
    await this.connect();
    const safeUpdates = {};
    for (const [k, v] of Object.entries(updates || {})) {
      if (APP_UPDATABLE_COLS[k] && v !== void 0) {
        safeUpdates[k] = v;
      }
    }
    const localIdx = this.localData.applications.findIndex((a) => a.id === id);
    if (this.isUsingPostgres && this.pool) {
      try {
        const existing = await this.pool.query("SELECT * FROM applications WHERE id = $1", [id]);
        if (existing.rows[0]) {
          const cur = mapApplication(existing.rows[0]);
          const updated = { ...cur, ...safeUpdates };
          const keys = Object.keys(safeUpdates);
          if (keys.length > 0) {
            const setClause = keys.map((k, i) => {
              const col = APP_UPDATABLE_COLS[k];
              return APP_JSONB_COLS.has(k) ? `${col} = $${i + 2}::jsonb` : `${col} = $${i + 2}`;
            }).join(", ");
            const values = keys.map((k) => {
              const v = safeUpdates[k];
              if (APP_JSONB_COLS.has(k) || Array.isArray(v)) return JSON.stringify(v);
              return v;
            });
            await this.pool.query(`UPDATE applications SET ${setClause} WHERE id = $1`, [id, ...values]);
          }
          if (localIdx >= 0) this.localData.applications[localIdx] = { ...this.localData.applications[localIdx], ...safeUpdates };
          return updated;
        }
        return null;
      } catch (err) {
        console.warn("Postgres updateApplication failed:", err.message);
      }
    }

    if (localIdx >= 0) {
      this.localData.applications[localIdx] = { ...this.localData.applications[localIdx], ...safeUpdates };
      return this.localData.applications[localIdx];
    }
    return null;
  }

  async getPartnerships() {
    await this.connect();
    if (this.isUsingPostgres && this.pool) {
      try {
        const { rows } = await this.pool.query("SELECT * FROM partnerships");
        return rows.map(mapPartnership);
      } catch (err) {
        console.warn("Postgres getPartnerships failed, using local data:", err.message);
      }
    }
    return this.localData.partnerships;
  }

  async createPartnership(partnership) {
    await this.connect();
    const newMoU = {
      ...partnership,
      id: `mou_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`
    };

    if (this.isUsingPostgres && this.pool) {
      try {
        await this.pool.query(
          `INSERT INTO partnerships (id, universityName, companyName, mouTitle, signedDate, validUntil, focusAreas, studentInternshipsCommitted, researchBudget, status, keyContact, highlights)
           VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9,$10,$11,$12::jsonb)`,
          [
            newMoU.id, newMoU.universityName, newMoU.companyName, newMoU.mouTitle,
            newMoU.signedDate, newMoU.validUntil, JSON.stringify(newMoU.focusAreas || []),
            newMoU.studentInternshipsCommitted, newMoU.researchBudget, newMoU.status,
            newMoU.keyContact, JSON.stringify(newMoU.highlights || [])
          ]
        );
      } catch (err) {
        console.warn("Postgres createPartnership failed:", err.message);
      }
    }

    this.localData.partnerships.unshift(newMoU);
    return newMoU;
  }

  async getDrives() {
    await this.connect();
    if (this.isUsingPostgres && this.pool) {
      try {
        const { rows } = await this.pool.query("SELECT * FROM drives");
        return rows.map(mapDrive);
      } catch (err) {
        console.warn("Postgres getDrives failed, using local data:", err.message);
      }
    }
    return this.localData.drives;
  }

  async createDrive(drive) {
    await this.connect();
    const newDrive = {
      ...drive,
      id: `drv_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`
    };

    if (this.isUsingPostgres && this.pool) {
      try {
        await this.pool.query(
          `INSERT INTO drives (id, companyName, driveTitle, date, targetDepartments, eligibleCount, registeredCount, rounds, venue, status, packageOffered)
           VALUES ($1,$2,$3,$4,$5::jsonb,$6,$7,$8::jsonb,$9,$10,$11)`,
          [
            newDrive.id, newDrive.companyName, newDrive.driveTitle, newDrive.date,
            JSON.stringify(newDrive.targetDepartments || []), newDrive.eligibleCount,
            newDrive.registeredCount, JSON.stringify(newDrive.rounds || []),
            newDrive.venue, newDrive.status, newDrive.packageOffered
          ]
        );
      } catch (err) {
        console.warn("Postgres createDrive failed:", err.message);
      }
    }

    this.localData.drives.unshift(newDrive);
    return newDrive;
  }

  async getStats() {
    await this.connect();
    if (this.isUsingPostgres && this.pool) {
      try {
        const [statsResult, studentResult, jobResult, mouResult] = await Promise.all([
          this.pool.query("SELECT * FROM stats WHERE id = 'stats_001'"),
          this.pool.query("SELECT count(*) AS c FROM users WHERE role = 'student'"),
          this.pool.query("SELECT DISTINCT companyName AS c FROM jobs"),
          this.pool.query("SELECT count(*) AS c FROM partnerships WHERE status = 'active'")
        ]);
        const statsDoc = mapStats(statsResult.rows[0]);
        const studentCount = Number(studentResult.rows[0]?.c || 0);
        const jobCompanies = jobResult.rows.map((r) => r.c);
        const activeMoUs = Number(mouResult.rows[0]?.c || 0);
        return {
          ...statsDoc,
          totalStudentsRegistered: studentCount * 120 + 4200,
          activeHiringPartners: jobCompanies.length + 28,
          totalActiveMoUs: activeMoUs + 18
        };
      } catch (err) {
        console.warn("Postgres getStats failed, using local stats:", err.message);
      }
    }

    const studentCount = this.localData.users.filter((u) => u.role === "student").length;
    const uniqueCompanies = new Set(this.localData.jobs.map((j) => j.companyName));
    const activeMoUs = this.localData.partnerships.filter((p) => p.status === "active").length;

    return {
      totalStudentsRegistered: (studentCount || 24) * 120 + 4200,
      placementPercentage: 88.4,
      avgPackageLPA: 12.8,
      highestPackageLPA: 54.0,
      activeHiringPartners: uniqueCompanies.size + 28,
      totalOffersExtended: 1840,
      totalActiveMoUs: activeMoUs + 18,
      internshipsCompleted: 920,
      ...(this.localData.stats || {})
    };
  }
}

const dbService = new DatabaseService();

// Trigger initial connect in background with error handling
dbService.connect().catch((err) => {
  console.warn("Initial DB connection attempt notice:", err.message);
});

export { dbService };
