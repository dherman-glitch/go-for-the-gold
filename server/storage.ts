import { drizzle } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import { eq, and, desc } from "drizzle-orm";
import {
  users, companies, students, resumes, jobs, applications,
  type User, type InsertUser,
  type Company, type InsertCompany,
  type Student, type InsertStudent,
  type Resume, type InsertResume,
  type Job, type InsertJob,
  type Application, type InsertApplication,
} from "@shared/schema";

const sqlite = new Database("hireboard.db");
export const db = drizzle(sqlite);

// Create tables if they don't exist
sqlite.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    role TEXT NOT NULL,
    name TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS companies (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    industry TEXT NOT NULL,
    description TEXT NOT NULL,
    website TEXT,
    location TEXT NOT NULL,
    size TEXT NOT NULL,
    logo_url TEXT,
    status TEXT NOT NULL DEFAULT 'active'
  );

  CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    university TEXT NOT NULL,
    major TEXT NOT NULL,
    graduation_year TEXT NOT NULL,
    bio TEXT,
    skills TEXT NOT NULL DEFAULT '[]',
    linkedin_url TEXT,
    status TEXT NOT NULL DEFAULT 'active'
  );

  CREATE TABLE IF NOT EXISTS resumes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    summary TEXT NOT NULL,
    experience TEXT NOT NULL,
    education TEXT NOT NULL,
    skills TEXT NOT NULL,
    is_public INTEGER NOT NULL DEFAULT 1,
    file_url TEXT,
    file_name TEXT,
    file_stored_name TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    requirements TEXT NOT NULL,
    location TEXT NOT NULL,
    type TEXT NOT NULL,
    salary TEXT,
    deadline TEXT,
    status TEXT NOT NULL DEFAULT 'open',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    job_id INTEGER NOT NULL,
    student_id INTEGER NOT NULL,
    resume_id INTEGER NOT NULL,
    cover_letter TEXT,
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TEXT NOT NULL
  );
`);

// Add file columns to existing resumes table if they don't exist yet
try { sqlite.exec(`ALTER TABLE resumes ADD COLUMN file_url TEXT`); } catch {}
try { sqlite.exec(`ALTER TABLE resumes ADD COLUMN file_name TEXT`); } catch {}
try { sqlite.exec(`ALTER TABLE resumes ADD COLUMN file_stored_name TEXT`); } catch {}

// Admin account is created via the /admin-setup page — no default seeding.

export interface IStorage {
  // Users
  getUserByEmail(email: string): User | undefined;
  getUserById(id: number): User | undefined;
  createUser(data: InsertUser): User;
  getAllUsers(): User[];

  // Companies
  getCompanyByUserId(userId: number): Company | undefined;
  getCompanyById(id: number): Company | undefined;
  getAllCompanies(): Company[];
  createCompany(data: InsertCompany): Company;
  updateCompany(id: number, data: Partial<Company>): Company | undefined;

  // Students
  getStudentByUserId(userId: number): Student | undefined;
  getStudentById(id: number): Student | undefined;
  getAllStudents(): Student[];
  createStudent(data: InsertStudent): Student;
  updateStudent(id: number, data: Partial<Student>): Student | undefined;

  // Resumes
  getResumesByStudentId(studentId: number): Resume[];
  getResumeById(id: number): Resume | undefined;
  getPublicResumes(): Resume[];
  createResume(data: InsertResume): Resume;
  updateResume(id: number, data: Partial<Resume>): Resume | undefined;
  deleteResume(id: number): void;

  // Jobs
  getAllOpenJobs(): Job[];
  getAllJobs(): Job[];
  getJobsByCompanyId(companyId: number): Job[];
  getJobById(id: number): Job | undefined;
  createJob(data: InsertJob): Job;
  updateJob(id: number, data: Partial<Job>): Job | undefined;

  // Applications
  getApplicationsByStudentId(studentId: number): Application[];
  getApplicationsByJobId(jobId: number): Application[];
  getAllApplications(): Application[];
  createApplication(data: InsertApplication): Application;
  updateApplication(id: number, data: Partial<Application>): Application | undefined;
  getApplicationByStudentAndJob(studentId: number, jobId: number): Application | undefined;
}

export const storage: IStorage = {
  // Users
  getUserByEmail(email) {
    return db.select().from(users).where(eq(users.email, email)).get();
  },
  getUserById(id) {
    return db.select().from(users).where(eq(users.id, id)).get();
  },
  createUser(data) {
    return db.insert(users).values(data).returning().get();
  },
  getAllUsers() {
    return db.select().from(users).all();
  },

  // Companies
  getCompanyByUserId(userId) {
    return db.select().from(companies).where(eq(companies.userId, userId)).get();
  },
  getCompanyById(id) {
    return db.select().from(companies).where(eq(companies.id, id)).get();
  },
  getAllCompanies() {
    return db.select().from(companies).all();
  },
  createCompany(data) {
    return db.insert(companies).values(data).returning().get();
  },
  updateCompany(id, data) {
    return db.update(companies).set(data).where(eq(companies.id, id)).returning().get();
  },

  // Students
  getStudentByUserId(userId) {
    return db.select().from(students).where(eq(students.userId, userId)).get();
  },
  getStudentById(id) {
    return db.select().from(students).where(eq(students.id, id)).get();
  },
  getAllStudents() {
    return db.select().from(students).all();
  },
  createStudent(data) {
    return db.insert(students).values(data).returning().get();
  },
  updateStudent(id, data) {
    return db.update(students).set(data).where(eq(students.id, id)).returning().get();
  },

  // Resumes
  getResumesByStudentId(studentId) {
    return db.select().from(resumes).where(eq(resumes.studentId, studentId)).orderBy(desc(resumes.createdAt)).all();
  },
  getResumeById(id) {
    return db.select().from(resumes).where(eq(resumes.id, id)).get();
  },
  getPublicResumes() {
    return db.select().from(resumes).where(eq(resumes.isPublic, 1)).orderBy(desc(resumes.createdAt)).all();
  },
  createResume(data) {
    return db.insert(resumes).values(data).returning().get();
  },
  updateResume(id, data) {
    return db.update(resumes).set(data).where(eq(resumes.id, id)).returning().get();
  },
  deleteResume(id) {
    db.delete(resumes).where(eq(resumes.id, id)).run();
  },

  // Jobs
  getAllOpenJobs() {
    return db.select().from(jobs).where(eq(jobs.status, "open")).orderBy(desc(jobs.createdAt)).all();
  },
  getAllJobs() {
    return db.select().from(jobs).orderBy(desc(jobs.createdAt)).all();
  },
  getJobsByCompanyId(companyId) {
    return db.select().from(jobs).where(eq(jobs.companyId, companyId)).orderBy(desc(jobs.createdAt)).all();
  },
  getJobById(id) {
    return db.select().from(jobs).where(eq(jobs.id, id)).get();
  },
  createJob(data) {
    return db.insert(jobs).values(data).returning().get();
  },
  updateJob(id, data) {
    return db.update(jobs).set(data).where(eq(jobs.id, id)).returning().get();
  },

  // Applications
  getApplicationsByStudentId(studentId) {
    return db.select().from(applications).where(eq(applications.studentId, studentId)).orderBy(desc(applications.createdAt)).all();
  },
  getApplicationsByJobId(jobId) {
    return db.select().from(applications).where(eq(applications.jobId, jobId)).orderBy(desc(applications.createdAt)).all();
  },
  getAllApplications() {
    return db.select().from(applications).orderBy(desc(applications.createdAt)).all();
  },
  createApplication(data) {
    return db.insert(applications).values(data).returning().get();
  },
  updateApplication(id, data) {
    return db.update(applications).set(data).where(eq(applications.id, id)).returning().get();
  },
  getApplicationByStudentAndJob(studentId, jobId) {
    return db.select().from(applications)
      .where(and(eq(applications.studentId, studentId), eq(applications.jobId, jobId)))
      .get();
  },
};
