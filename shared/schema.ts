import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table — supports three roles: student, company, admin
export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull(), // 'student' | 'company' | 'admin'
  name: text("name").notNull(),
  createdAt: text("created_at").notNull(),
});

// Company profiles
export const companies = sqliteTable("companies", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull(),
  name: text("name").notNull(),
  industry: text("industry").notNull(),
  description: text("description").notNull(),
  website: text("website"),
  location: text("location").notNull(),
  size: text("size").notNull(), // e.g. "1-10", "11-50", "51-200", "201-500", "500+"
  logoUrl: text("logo_url"),
  status: text("status").notNull().default("active"), // 'active' | 'suspended'
});

// Student profiles
export const students = sqliteTable("students", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull(),
  university: text("university").notNull(),
  major: text("major").notNull(),
  graduationYear: text("graduation_year").notNull(),
  bio: text("bio"),
  skills: text("skills").notNull().default("[]"), // JSON array
  linkedinUrl: text("linkedin_url"),
  status: text("status").notNull().default("active"), // 'active' | 'suspended'
});

// Resumes posted by students
export const resumes = sqliteTable("resumes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  studentId: integer("student_id").notNull(),
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  experience: text("experience").notNull(), // JSON array of {title, company, duration, description}
  education: text("education").notNull(),   // JSON array of {degree, school, year}
  skills: text("skills").notNull(),         // JSON array
  isPublic: integer("is_public").notNull().default(1), // 0 or 1
  // Uploaded file fields (optional)
  fileUrl: text("file_url"),        // /api/files/<storedName>
  fileName: text("file_name"),      // original filename shown to users
  fileStoredName: text("file_stored_name"), // stored filename on disk
  createdAt: text("created_at").notNull(),
});

// Job postings by companies
export const jobs = sqliteTable("jobs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  companyId: integer("company_id").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  requirements: text("requirements").notNull(), // JSON array
  location: text("location").notNull(),
  type: text("type").notNull(), // 'full-time' | 'part-time' | 'internship' | 'co-op'
  salary: text("salary"),
  deadline: text("deadline"),
  status: text("status").notNull().default("open"), // 'open' | 'closed' | 'suspended'
  createdAt: text("created_at").notNull(),
});

// Applications — student applies to a job
export const applications = sqliteTable("applications", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  jobId: integer("job_id").notNull(),
  studentId: integer("student_id").notNull(),
  resumeId: integer("resume_id").notNull(),
  coverLetter: text("cover_letter"),
  status: text("status").notNull().default("pending"), // 'pending' | 'reviewed' | 'accepted' | 'rejected'
  createdAt: text("created_at").notNull(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const insertCompanySchema = createInsertSchema(companies).omit({ id: true });
export const insertStudentSchema = createInsertSchema(students).omit({ id: true });
export const insertResumeSchema = createInsertSchema(resumes).omit({ id: true });
export const insertJobSchema = createInsertSchema(jobs).omit({ id: true });
export const insertApplicationSchema = createInsertSchema(applications).omit({ id: true });

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Company = typeof companies.$inferSelect;
export type InsertCompany = z.infer<typeof insertCompanySchema>;

export type Student = typeof students.$inferSelect;
export type InsertStudent = z.infer<typeof insertStudentSchema>;

export type Resume = typeof resumes.$inferSelect;
export type InsertResume = z.infer<typeof insertResumeSchema>;

export type Job = typeof jobs.$inferSelect;
export type InsertJob = z.infer<typeof insertJobSchema>;

export type Application = typeof applications.$inferSelect;
export type InsertApplication = z.infer<typeof insertApplicationSchema>;
