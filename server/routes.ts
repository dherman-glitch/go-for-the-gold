import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import multer from "multer";
import path from "path";
import fs from "fs";

// Ensure uploads directory exists
const UPLOADS_DIR = path.join(process.cwd(), "uploads");
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
    filename: (_req, file, cb) => {
      const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
      cb(null, `${unique}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_")}`);
    },
  }),
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB max
});

export function registerRoutes(httpServer: Server, app: Express) {
  // ─── AUTH ──────────────────────────────────────────────────────────────────

  // Login
  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: "Email and password required" });

    const user = storage.getUserByEmail(email);
    if (!user || user.password !== password) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    const { password: _, ...safeUser } = user;
    return res.json({ user: safeUser });
  });

  // Register student
  app.post("/api/auth/register/student", (req, res) => {
    const { email, password, name, university, major, graduationYear, bio, skills } = req.body;
    if (!email || !password || !name || !university || !major || !graduationYear) {
      return res.status(400).json({ message: "All required fields must be filled" });
    }
    const existing = storage.getUserByEmail(email);
    if (existing) return res.status(409).json({ message: "Email already registered" });

    const user = storage.createUser({ email, password, role: "student", name, createdAt: new Date().toISOString() });
    const student = storage.createStudent({
      userId: user.id,
      university,
      major,
      graduationYear,
      bio: bio || null,
      skills: JSON.stringify(skills || []),
      linkedinUrl: null,
      status: "active",
    });
    const { password: _, ...safeUser } = user;
    return res.json({ user: safeUser, student });
  });

  // Register company
  app.post("/api/auth/register/company", (req, res) => {
    const { email, password, name, companyName, industry, description, location, size, website } = req.body;
    if (!email || !password || !name || !companyName || !industry || !description || !location || !size) {
      return res.status(400).json({ message: "All required fields must be filled" });
    }
    const existing = storage.getUserByEmail(email);
    if (existing) return res.status(409).json({ message: "Email already registered" });

    const user = storage.createUser({ email, password, role: "company", name, createdAt: new Date().toISOString() });
    const company = storage.createCompany({
      userId: user.id,
      name: companyName,
      industry,
      description,
      website: website || null,
      location,
      size,
      logoUrl: null,
      status: "active",
    });
    const { password: _, ...safeUser } = user;
    return res.json({ user: safeUser, company });
  });

  // ─── ADMIN SETUP (secret one-time route) ───────────────────────────────────
  // Only works if no admin account exists yet. Requires a setup token.
  const ADMIN_SETUP_TOKEN = "gftgat-admin-setup-2026";

  app.post("/api/auth/register/admin", (req, res) => {
    const { email, password, name, setupToken } = req.body;
    if (!email || !password || !name || !setupToken) {
      return res.status(400).json({ message: "All fields are required" });
    }
    if (setupToken !== ADMIN_SETUP_TOKEN) {
      return res.status(403).json({ message: "Invalid setup token" });
    }
    // Only allow if no admin exists yet
    const allUsers = storage.getAllUsers ? storage.getAllUsers() : [];
    const adminExists = allUsers.some((u: any) => u.role === "admin");
    if (adminExists) {
      return res.status(409).json({ message: "An admin account already exists" });
    }
    const existing = storage.getUserByEmail(email);
    if (existing) return res.status(409).json({ message: "Email already registered" });
    const user = storage.createUser({ email, password, role: "admin", name, createdAt: new Date().toISOString() });
    const { password: _, ...safeUser } = user;
    return res.json({ user: safeUser });
  });

  // ─── COMPANIES ─────────────────────────────────────────────────────────────

  app.get("/api/companies", (_, res) => {
    const all = storage.getAllCompanies();
    const allUsers = storage.getAllUsers();
    const active = all.filter(c => c.status === "active").map(c => {
      const user = allUsers.find(u => u.id === c.userId);
      return { ...c, contactName: user?.name, contactEmail: user?.email };
    });
    res.json(active);
  });

  app.get("/api/companies/all", (_, res) => {
    const all = storage.getAllCompanies();
    const allUsers = storage.getAllUsers();
    const enriched = all.map(c => {
      const user = allUsers.find(u => u.id === c.userId);
      return { ...c, contactName: user?.name, contactEmail: user?.email };
    });
    res.json(enriched);
  });

  app.get("/api/companies/me/:userId", (req, res) => {
    const company = storage.getCompanyByUserId(Number(req.params.userId));
    if (!company) return res.status(404).json({ message: "Company not found" });
    res.json(company);
  });

  app.get("/api/companies/:id", (req, res) => {
    const company = storage.getCompanyById(Number(req.params.id));
    if (!company) return res.status(404).json({ message: "Not found" });
    res.json(company);
  });

  app.patch("/api/companies/:id", (req, res) => {
    const updated = storage.updateCompany(Number(req.params.id), req.body);
    if (!updated) return res.status(404).json({ message: "Not found" });
    res.json(updated);
  });

  // ─── STUDENTS ──────────────────────────────────────────────────────────────

  app.get("/api/students", (_, res) => {
    const all = storage.getAllStudents();
    const allUsers = storage.getAllUsers();
    const enriched = all.map(s => {
      const user = allUsers.find(u => u.id === s.userId);
      return { ...s, name: user?.name, email: user?.email };
    });
    res.json(enriched);
  });

  app.get("/api/students/me/:userId", (req, res) => {
    const student = storage.getStudentByUserId(Number(req.params.userId));
    if (!student) return res.status(404).json({ message: "Not found" });
    res.json(student);
  });

  app.patch("/api/students/:id", (req, res) => {
    const updated = storage.updateStudent(Number(req.params.id), req.body);
    if (!updated) return res.status(404).json({ message: "Not found" });
    res.json(updated);
  });

  // ─── RESUMES ───────────────────────────────────────────────────────────────

  app.get("/api/resumes/public", (_, res) => {
    const list = storage.getPublicResumes();
    const allStudents = storage.getAllStudents();
    const allUsers = storage.getAllUsers();
    const enriched = list.map(r => {
      const student = allStudents.find(s => s.id === r.studentId);
      const user = allUsers.find(u => student && u.id === student.userId);
      return { ...r, studentName: user?.name, university: student?.university, major: student?.major };
    });
    res.json(enriched);
  });

  app.get("/api/resumes/student/:studentId", (req, res) => {
    const list = storage.getResumesByStudentId(Number(req.params.studentId));
    res.json(list);
  });

  app.get("/api/resumes/:id", (req, res) => {
    const resume = storage.getResumeById(Number(req.params.id));
    if (!resume) return res.status(404).json({ message: "Not found" });
    res.json(resume);
  });

  app.post("/api/resumes", (req, res) => {
    const data = {
      ...req.body,
      createdAt: new Date().toISOString(),
      experience: typeof req.body.experience === "string" ? req.body.experience : JSON.stringify(req.body.experience || []),
      education: typeof req.body.education === "string" ? req.body.education : JSON.stringify(req.body.education || []),
      skills: typeof req.body.skills === "string" ? req.body.skills : JSON.stringify(req.body.skills || []),
    };
    const resume = storage.createResume(data);
    res.json(resume);
  });

  app.patch("/api/resumes/:id", (req, res) => {
    const updated = storage.updateResume(Number(req.params.id), req.body);
    if (!updated) return res.status(404).json({ message: "Not found" });
    res.json(updated);
  });

  app.delete("/api/resumes/:id", (req, res) => {
    storage.deleteResume(Number(req.params.id));
    res.json({ success: true });
  });

  // ─── JOBS ──────────────────────────────────────────────────────────────────

  app.get("/api/jobs", (_, res) => {
    const list = storage.getAllOpenJobs();
    const allCompanies = storage.getAllCompanies();
    const enriched = list.map(j => {
      const company = allCompanies.find(c => c.id === j.companyId);
      return { ...j, companyName: company?.name, companyIndustry: company?.industry };
    });
    res.json(enriched);
  });

  app.get("/api/jobs/all", (_, res) => {
    const list = storage.getAllJobs();
    const allCompanies = storage.getAllCompanies();
    const allUsers = storage.getAllUsers();
    const enriched = list.map(j => {
      const company = allCompanies.find(c => c.id === j.companyId);
      const user = allUsers.find(u => company && u.id === company.userId);
      return { ...j, companyName: company?.name, companyIndustry: company?.industry, companyContact: user?.email };
    });
    res.json(enriched);
  });

  app.get("/api/jobs/company/:companyId", (req, res) => {
    const list = storage.getJobsByCompanyId(Number(req.params.companyId));
    res.json(list);
  });

  app.get("/api/jobs/:id", (req, res) => {
    const job = storage.getJobById(Number(req.params.id));
    if (!job) return res.status(404).json({ message: "Not found" });
    const company = storage.getCompanyById(job.companyId);
    res.json({ ...job, companyName: company?.name, companyIndustry: company?.industry });
  });

  app.post("/api/jobs", (req, res) => {
    const data = {
      ...req.body,
      createdAt: new Date().toISOString(),
      requirements: typeof req.body.requirements === "string" ? req.body.requirements : JSON.stringify(req.body.requirements || []),
    };
    const job = storage.createJob(data);
    res.json(job);
  });

  app.patch("/api/jobs/:id", (req, res) => {
    const updated = storage.updateJob(Number(req.params.id), req.body);
    if (!updated) return res.status(404).json({ message: "Not found" });
    res.json(updated);
  });

  // ─── APPLICATIONS ──────────────────────────────────────────────────────────

  app.get("/api/applications/student/:studentId", (req, res) => {
    const list = storage.getApplicationsByStudentId(Number(req.params.studentId));
    const allJobs = storage.getAllJobs();
    const allCompanies = storage.getAllCompanies();
    const enriched = list.map(a => {
      const job = allJobs.find(j => j.id === a.jobId);
      const company = allCompanies.find(c => job && c.id === job.companyId);
      return { ...a, jobTitle: job?.title, companyName: company?.name };
    });
    res.json(enriched);
  });

  app.get("/api/applications/job/:jobId", (req, res) => {
    const list = storage.getApplicationsByJobId(Number(req.params.jobId));
    const allStudents = storage.getAllStudents();
    const allUsers = storage.getAllUsers();
    const enriched = list.map(a => {
      const student = allStudents.find(s => s.id === a.studentId);
      const user = allUsers.find(u => student && u.id === student.userId);
      return { ...a, studentName: user?.name, studentEmail: user?.email, university: student?.university };
    });
    res.json(enriched);
  });

  app.get("/api/applications/all", (_, res) => {
    const list = storage.getAllApplications();
    const allJobs = storage.getAllJobs();
    const allCompanies = storage.getAllCompanies();
    const allStudents = storage.getAllStudents();
    const allUsers = storage.getAllUsers();
    const enriched = list.map(a => {
      const job = allJobs.find(j => j.id === a.jobId);
      const company = allCompanies.find(c => job && c.id === job.companyId);
      const student = allStudents.find(s => s.id === a.studentId);
      const user = allUsers.find(u => student && u.id === student.userId);
      return { ...a, jobTitle: job?.title, companyName: company?.name, studentName: user?.name, studentEmail: user?.email };
    });
    res.json(enriched);
  });

  app.post("/api/applications", (req, res) => {
    const existing = storage.getApplicationByStudentAndJob(req.body.studentId, req.body.jobId);
    if (existing) return res.status(409).json({ message: "Already applied to this job" });
    const app2 = storage.createApplication({ ...req.body, createdAt: new Date().toISOString() });
    res.json(app2);
  });

  app.patch("/api/applications/:id", (req, res) => {
    const updated = storage.updateApplication(Number(req.params.id), req.body);
    if (!updated) return res.status(404).json({ message: "Not found" });
    res.json(updated);
  });

  // ─── ADMIN ─────────────────────────────────────────────────────────────────

  app.get("/api/admin/stats", (_, res) => {
    const allUsers = storage.getAllUsers();
    const allCompanies = storage.getAllCompanies();
    const allStudents = storage.getAllStudents();
    const allJobs = storage.getAllJobs();
    const allApplications = storage.getAllApplications();

    res.json({
      totalUsers: allUsers.length,
      totalCompanies: allCompanies.length,
      totalStudents: allStudents.length,
      activeJobs: allJobs.filter(j => j.status === "open").length,
      totalJobs: allJobs.length,
      totalApplications: allApplications.length,
      pendingApplications: allApplications.filter(a => a.status === "pending").length,
    });
  });

  // Toggle user/company/student suspension
  app.patch("/api/admin/users/:id/status", (req, res) => {
    const user = storage.getUserById(Number(req.params.id));
    if (!user) return res.status(404).json({ message: "Not found" });
    const { status } = req.body;
    if (user.role === "company") {
      const company = storage.getCompanyByUserId(user.id);
      if (company) storage.updateCompany(company.id, { status });
    } else if (user.role === "student") {
      const student = storage.getStudentByUserId(user.id);
      if (student) storage.updateStudent(student.id, { status });
    }
    res.json({ success: true });
  });

  app.patch("/api/admin/jobs/:id/status", (req, res) => {
    const updated = storage.updateJob(Number(req.params.id), { status: req.body.status });
    if (!updated) return res.status(404).json({ message: "Not found" });
    res.json(updated);
  });

  // ─── FILE UPLOAD ───────────────────────────────────────────────────────────

  // Upload a résumé file — returns the filename and URL
  app.post("/api/upload/resume", upload.single("file"), (req, res) => {
    if (!req.file) return res.status(400).json({ message: "No file provided" });
    res.json({
      filename: req.file.originalname,
      storedName: req.file.filename,
      url: `/api/files/${req.file.filename}`,
      size: req.file.size,
      mimetype: req.file.mimetype,
    });
  });

  // Serve uploaded files
  app.get("/api/files/:filename", (req, res) => {
    const filePath = path.join(UPLOADS_DIR, req.params.filename);
    if (!fs.existsSync(filePath)) return res.status(404).json({ message: "File not found" });
    res.sendFile(filePath);
  });

  // Download an uploaded file (forces download header)
  app.get("/api/files/:filename/download", (req, res) => {
    const filePath = path.join(UPLOADS_DIR, req.params.filename);
    if (!fs.existsSync(filePath)) return res.status(404).json({ message: "File not found" });
    // Extract original name from stored filename (everything after the 2nd dash-segment)
    const parts = req.params.filename.split("-");
    const originalName = parts.slice(2).join("-") || req.params.filename;
    res.setHeader("Content-Disposition", `attachment; filename="${originalName}"`);
    res.sendFile(filePath);
  });
}
