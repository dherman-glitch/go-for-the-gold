import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import {
  FileText, Briefcase, Building2, LogOut, Plus, Eye, Send, ChevronRight,
  GraduationCap, MapPin, Globe, Users, Calendar, Loader2, Trash2, CheckCircle, Clock, XCircle,
  Upload, Download, ExternalLink, FilePlus
} from "lucide-react";

export default function StudentDashboard() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("jobs");
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [applyDialogOpen, setApplyDialogOpen] = useState(false);
  const [resumeDialogOpen, setResumeDialogOpen] = useState(false);
  const [selectedResumeId, setSelectedResumeId] = useState<number | null>(null);
  const [coverLetter, setCoverLetter] = useState("");

  // Fetch student profile
  const { data: student } = useQuery({
    queryKey: ["/api/students/me", user?.id],
    queryFn: () => apiRequest("GET", `/api/students/me/${user?.id}`).then(r => r.json()),
    enabled: !!user?.id,
  });

  // Fetch resumes
  const { data: resumes = [], isLoading: resumesLoading } = useQuery({
    queryKey: ["/api/resumes/student", student?.id],
    queryFn: () => apiRequest("GET", `/api/resumes/student/${student?.id}`).then(r => r.json()),
    enabled: !!student?.id,
  });

  // Fetch open jobs
  const { data: jobs = [], isLoading: jobsLoading } = useQuery({
    queryKey: ["/api/jobs"],
    queryFn: () => apiRequest("GET", "/api/jobs").then(r => r.json()),
  });

  // Fetch companies
  const { data: companies = [] } = useQuery({
    queryKey: ["/api/companies"],
    queryFn: () => apiRequest("GET", "/api/companies").then(r => r.json()),
  });

  // Fetch applications
  const { data: applications = [] } = useQuery({
    queryKey: ["/api/applications/student", student?.id],
    queryFn: () => apiRequest("GET", `/api/applications/student/${student?.id}`).then(r => r.json()),
    enabled: !!student?.id,
  });

  const applyMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/applications", data).then(r => {
      if (!r.ok) return r.json().then(e => { throw new Error(e.message); });
      return r.json();
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/applications/student", student?.id] });
      setApplyDialogOpen(false);
      setCoverLetter("");
      setSelectedResumeId(null);
      toast({ title: "Application submitted", description: "Your application was sent successfully." });
    },
    onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  const deleteResumeMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/resumes/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/resumes/student", student?.id] }),
  });

  const handleApply = () => {
    if (!selectedResumeId) return toast({ title: "Please select a resume", variant: "destructive" });
    applyMutation.mutate({
      jobId: selectedJob.id,
      studentId: student?.id,
      resumeId: selectedResumeId,
      coverLetter,
      status: "pending",
    });
  };

  const appliedJobIds = applications.map((a: any) => a.jobId);

  const statusIcon = (status: string) => {
    if (status === "accepted") return <CheckCircle className="w-3.5 h-3.5 text-green-600" />;
    if (status === "rejected") return <XCircle className="w-3.5 h-3.5 text-red-600" />;
    if (status === "reviewed") return <Eye className="w-3.5 h-3.5 text-blue-600" />;
    return <Clock className="w-3.5 h-3.5 text-yellow-600" />;
  };

  const statusColor = (status: string) => {
    if (status === "accepted") return "bg-green-100 text-green-700";
    if (status === "rejected") return "bg-red-100 text-red-700";
    if (status === "reviewed") return "bg-blue-100 text-blue-700";
    return "bg-yellow-100 text-yellow-700";
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="w-60 bg-sidebar-background flex flex-col border-r border-sidebar-border">
        <div className="p-4 flex items-center gap-2 border-b border-sidebar-border">
          <svg viewBox="0 0 32 32" width="26" height="26" fill="none">
            <rect width="32" height="32" rx="6" fill="#3b5bdb"/>
            <path d="M8 22V12h5c2.2 0 3.5 1.3 3.5 3.2 0 1.9-1.3 3.2-3.5 3.2H10v3.6H8zm2-5.2h2.8c1.1 0 1.7-.6 1.7-1.6s-.6-1.6-1.7-1.6H10v3.2zm7 5.2V12h4.2c3 0 4.8 1.8 4.8 5s-1.8 5-4.8 5H19zm2-1.6h2c1.8 0 2.8-1.2 2.8-3.4 0-2.2-1-3.4-2.8-3.4H21v6.8z" fill="white"/>
          </svg>
          <span className="font-bold text-sidebar-foreground text-base">Go for the Gold at All Times.</span>
        </div>

        <div className="p-3 border-b border-sidebar-border">
          <div className="flex items-center gap-2 p-2 rounded-lg bg-sidebar-accent">
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-bold">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-sidebar-foreground text-sm font-medium truncate">{user?.name}</div>
              <div className="text-sidebar-foreground/50 text-xs flex items-center gap-1">
                <GraduationCap className="w-3 h-3" /> Student
              </div>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-2 space-y-0.5">
          {[
            { id: "jobs", icon: Briefcase, label: "Browse Jobs" },
            { id: "companies", icon: Building2, label: "Companies" },
            { id: "resumes", icon: FileText, label: "My Resumes" },
            { id: "applications", icon: Send, label: "My Applications" },
          ].map(item => (
            <button
              key={item.id}
              data-testid={`nav-${item.id}`}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
                activeTab === item.id
                  ? "bg-sidebar-primary text-white font-medium"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              }`}
            >
              <item.icon className="w-4 h-4 flex-shrink-0" />
              {item.label}
              {item.id === "applications" && applications.length > 0 && (
                <span className="ml-auto text-xs bg-white/20 px-1.5 py-0.5 rounded-full">{applications.length}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="p-2 border-t border-sidebar-border">
          <button
            data-testid="button-logout"
            onClick={logout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
          >
            <LogOut className="w-4 h-4" /> Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto">
        <div className="p-6 max-w-4xl mx-auto">

          {/* ── Browse Jobs ─────────────────────────────────────────── */}
          {activeTab === "jobs" && (
            <div>
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h1 className="text-xl font-bold">Browse Jobs</h1>
                  <p className="text-muted-foreground text-sm">{jobs.length} open positions available</p>
                </div>
              </div>
              {jobsLoading ? (
                <div className="flex justify-center py-16"><Loader2 className="animate-spin text-primary w-6 h-6" /></div>
              ) : jobs.length === 0 ? (
                <Card><CardContent className="py-12 text-center text-muted-foreground">No open positions right now. Check back soon.</CardContent></Card>
              ) : (
                <div className="space-y-3">
                  {jobs.map((job: any) => (
                    <Card key={job.id} data-testid={`card-job-${job.id}`} className="hover-elevate cursor-pointer" onClick={() => { setSelectedJob(job); setApplyDialogOpen(true); }}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-semibold text-base">{job.title}</h3>
                              {appliedJobIds.includes(job.id) && (
                                <Badge variant="outline" className="text-xs text-green-600 border-green-300">Applied</Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-3 text-sm text-muted-foreground flex-wrap">
                              <span className="flex items-center gap-1"><Building2 className="w-3.5 h-3.5" />{job.companyName}</span>
                              <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{job.location}</span>
                              {job.salary && <span className="text-green-700 font-medium">{job.salary}</span>}
                            </div>
                            <p className="text-sm text-muted-foreground mt-1.5 line-clamp-2">{job.description}</p>
                          </div>
                          <div className="flex flex-col items-end gap-2 flex-shrink-0">
                            <Badge variant="secondary">{job.type}</Badge>
                            <ChevronRight className="w-4 h-4 text-muted-foreground" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── Companies ──────────────────────────────────────────── */}
          {activeTab === "companies" && (
            <div>
              <div className="mb-5">
                <h1 className="text-xl font-bold">Registered Companies</h1>
                <p className="text-muted-foreground text-sm">{companies.length} employers on the platform</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {companies.map((company: any) => (
                  <Card key={company.id} data-testid={`card-company-${company.id}`}>
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <Building2 className="w-5 h-5 text-primary" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-semibold text-sm">{company.name}</h3>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5 flex-wrap">
                            <span>{company.industry}</span>
                            <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{company.location}</span>
                            <span className="flex items-center gap-1"><Users className="w-3 h-3" />{company.size}</span>
                          </div>
                          <p className="text-xs text-muted-foreground mt-1.5 line-clamp-2">{company.description}</p>
                          {company.website && (
                            <a href={company.website} target="_blank" rel="noopener noreferrer"
                              className="text-xs text-primary hover:underline flex items-center gap-1 mt-1"
                              onClick={e => e.stopPropagation()}>
                              <Globe className="w-3 h-3" /> Website
                            </a>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* ── My Resumes ──────────────────────────────────────────── */}
          {activeTab === "resumes" && (
            <div>
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h1 className="text-xl font-bold">My Resumes</h1>
                  <p className="text-muted-foreground text-sm">Manage your resume profiles</p>
                </div>
                <Dialog open={resumeDialogOpen} onOpenChange={setResumeDialogOpen}>
                  <DialogTrigger asChild>
                    <Button data-testid="button-add-resume" size="sm" className="gap-1.5">
                      <Plus className="w-4 h-4" /> Add Resume
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Create Resume</DialogTitle>
                    </DialogHeader>
                    <ResumeForm
                      studentId={student?.id}
                      onSuccess={() => {
                        setResumeDialogOpen(false);
                        queryClient.invalidateQueries({ queryKey: ["/api/resumes/student", student?.id] });
                        toast({ title: "Resume created successfully" });
                      }}
                    />
                  </DialogContent>
                </Dialog>
              </div>

              {resumesLoading ? (
                <div className="flex justify-center py-16"><Loader2 className="animate-spin text-primary w-6 h-6" /></div>
              ) : resumes.length === 0 ? (
                <Card><CardContent className="py-12 text-center text-muted-foreground">
                  <FileText className="w-10 h-10 mx-auto mb-3 opacity-30" />
                  <p>No resumes yet. Add your first resume to start applying.</p>
                </CardContent></Card>
              ) : (
                <div className="space-y-3">
                  {resumes.map((r: any) => (
                    <Card key={r.id} data-testid={`card-resume-${r.id}`}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center">
                              <FileText className="w-4.5 h-4.5 text-blue-600" />
                            </div>
                            <div>
                              <h3 className="font-semibold text-sm">{r.title}</h3>
                              <div className="text-xs text-muted-foreground flex items-center gap-2 mt-0.5 flex-wrap">
                                <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{new Date(r.createdAt).toLocaleDateString()}</span>
                                <Badge variant={r.isPublic ? "default" : "secondary"} className="text-xs">
                                  {r.isPublic ? "Public" : "Private"}
                                </Badge>
                                {r.fileName && (
                                  <span className="flex items-center gap-1 text-blue-600 font-medium">
                                    <Upload className="w-3 h-3" /> File attached
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{r.summary}</p>
                              {r.fileName && (
                                <a
                                  href={r.fileUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-xs text-primary hover:underline mt-1"
                                  onClick={e => e.stopPropagation()}
                                >
                                  <ExternalLink className="w-3 h-3" /> {r.fileName}
                                </a>
                              )}
                            </div>
                          </div>
                          <Button
                            size="icon"
                            variant="ghost"
                            data-testid={`button-delete-resume-${r.id}`}
                            onClick={() => deleteResumeMutation.mutate(r.id)}
                            className="text-destructive hover:text-destructive flex-shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── My Applications ──────────────────────────────────────── */}
          {activeTab === "applications" && (
            <div>
              <div className="mb-5">
                <h1 className="text-xl font-bold">My Applications</h1>
                <p className="text-muted-foreground text-sm">{applications.length} applications submitted</p>
              </div>
              {applications.length === 0 ? (
                <Card><CardContent className="py-12 text-center text-muted-foreground">
                  <Send className="w-10 h-10 mx-auto mb-3 opacity-30" />
                  <p>No applications yet. Browse jobs and start applying.</p>
                </CardContent></Card>
              ) : (
                <div className="space-y-3">
                  {applications.map((app: any) => (
                    <Card key={app.id} data-testid={`card-application-${app.id}`}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <h3 className="font-semibold text-sm">{app.jobTitle}</h3>
                            <p className="text-xs text-muted-foreground">{app.companyName}</p>
                            <div className="flex items-center gap-1 mt-1">
                              <Calendar className="w-3 h-3 text-muted-foreground" />
                              <span className="text-xs text-muted-foreground">{new Date(app.createdAt).toLocaleDateString()}</span>
                            </div>
                          </div>
                          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${statusColor(app.status)}`}>
                            {statusIcon(app.status)}
                            <span className="capitalize">{app.status}</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Apply Dialog */}
      <Dialog open={applyDialogOpen} onOpenChange={setApplyDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Apply for {selectedJob?.title}</DialogTitle>
          </DialogHeader>
          {selectedJob && (
            <div className="space-y-4">
              <div className="p-3 rounded-lg bg-muted text-sm space-y-1">
                <div className="font-medium">{selectedJob.title}</div>
                <div className="text-muted-foreground">{selectedJob.companyName} · {selectedJob.location}</div>
                <p className="text-muted-foreground text-xs mt-1">{selectedJob.description}</p>
              </div>

              {appliedJobIds.includes(selectedJob?.id) ? (
                <div className="text-center py-3 text-green-600 font-medium flex items-center justify-center gap-2">
                  <CheckCircle className="w-4 h-4" /> You've already applied for this position
                </div>
              ) : (
                <>
                  <div className="space-y-1.5">
                    <Label>Select Resume *</Label>
                    {resumes.length === 0 ? (
                      <p className="text-sm text-muted-foreground">No resumes yet. <button onClick={() => { setApplyDialogOpen(false); setActiveTab("resumes"); }} className="text-primary underline">Create one first.</button></p>
                    ) : (
                      <Select value={selectedResumeId?.toString()} onValueChange={v => setSelectedResumeId(Number(v))}>
                        <SelectTrigger><SelectValue placeholder="Choose a resume" /></SelectTrigger>
                        <SelectContent>
                          {resumes.map((r: any) => (
                            <SelectItem key={r.id} value={r.id.toString()}>{r.title}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label>Cover Letter (optional)</Label>
                    <Textarea
                      placeholder="Write a brief cover letter..."
                      value={coverLetter}
                      onChange={e => setCoverLetter(e.target.value)}
                      rows={3}
                    />
                  </div>
                  <Button
                    data-testid="button-submit-application"
                    className="w-full"
                    onClick={handleApply}
                    disabled={applyMutation.isPending || resumes.length === 0}
                  >
                    {applyMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Send className="w-4 h-4 mr-2" />}
                    Submit Application
                  </Button>
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ── Resume Form Component ──────────────────────────────────────────────────
function ResumeForm({ studentId, onSuccess }: { studentId: number; onSuccess: () => void }) {
  const [mode, setMode] = useState<"form" | "upload">("form");

  // Form fields
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [skillsText, setSkillsText] = useState("");
  const [education, setEducation] = useState("");
  const [experience, setExperience] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [saving, setSaving] = useState(false);

  // Upload fields
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadSummary, setUploadSummary] = useState("");
  const [uploadIsPublic, setUploadIsPublic] = useState(true);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useState<HTMLInputElement | null>(null);

  const handleSaveForm = async () => {
    if (!title || !summary) return;
    setSaving(true);
    try {
      const res = await apiRequest("POST", "/api/resumes", {
        studentId,
        title,
        summary,
        skills: JSON.stringify(skillsText.split(",").map(s => s.trim()).filter(Boolean)),
        experience: JSON.stringify(experience ? [{ description: experience }] : []),
        education: JSON.stringify(education ? [{ description: education }] : []),
        isPublic: isPublic ? 1 : 0,
      });
      if (res.ok) onSuccess();
    } finally {
      setSaving(false);
    }
  };

  const handleUploadSave = async () => {
    if (!uploadTitle || !selectedFile) return;
    setUploading(true);
    try {
      // 1. Upload the file
      const formData = new FormData();
      formData.append("file", selectedFile);
      const uploadRes = await fetch("/api/upload/resume", { method: "POST", body: formData });
      if (!uploadRes.ok) throw new Error("File upload failed");
      const fileData = await uploadRes.json();

      // 2. Save the resume record with file info
      const res = await apiRequest("POST", "/api/resumes", {
        studentId,
        title: uploadTitle,
        summary: uploadSummary || `Uploaded résumé: ${selectedFile.name}`,
        skills: JSON.stringify([]),
        experience: JSON.stringify([]),
        education: JSON.stringify([]),
        isPublic: uploadIsPublic ? 1 : 0,
        fileUrl: fileData.url,
        fileName: fileData.filename,
        fileStoredName: fileData.storedName,
      });
      if (res.ok) onSuccess();
    } catch (err: any) {
      alert(err.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Mode toggle */}
      <div className="flex rounded-lg border overflow-hidden">
        <button
          type="button"
          data-testid="tab-resume-form"
          onClick={() => setMode("form")}
          className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium transition-colors ${
            mode === "form" ? "bg-primary text-white" : "bg-background hover:bg-muted text-muted-foreground"
          }`}
        >
          <FilePlus className="w-4 h-4" /> Fill in Résumé
        </button>
        <button
          type="button"
          data-testid="tab-resume-upload"
          onClick={() => setMode("upload")}
          className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium transition-colors ${
            mode === "upload" ? "bg-primary text-white" : "bg-background hover:bg-muted text-muted-foreground"
          }`}
        >
          <Upload className="w-4 h-4" /> Upload File
        </button>
      </div>

      {/* Fill-in form */}
      {mode === "form" && (
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label>Resume Title *</Label>
            <Input data-testid="input-resume-title" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Software Engineer Resume" />
          </div>
          <div className="space-y-1.5">
            <Label>Professional Summary *</Label>
            <Textarea data-testid="input-resume-summary" value={summary} onChange={e => setSummary(e.target.value)} placeholder="A brief professional summary..." rows={2} />
          </div>
          <div className="space-y-1.5">
            <Label>Skills (comma separated)</Label>
            <Input data-testid="input-resume-skills" value={skillsText} onChange={e => setSkillsText(e.target.value)} placeholder="Python, React, SQL, Leadership..." />
          </div>
          <div className="space-y-1.5">
            <Label>Education</Label>
            <Textarea data-testid="input-resume-education" value={education} onChange={e => setEducation(e.target.value)} placeholder="B.S. Computer Science, MIT, 2026..." rows={2} />
          </div>
          <div className="space-y-1.5">
            <Label>Experience</Label>
            <Textarea data-testid="input-resume-experience" value={experience} onChange={e => setExperience(e.target.value)} placeholder="Software Engineering Intern at Acme Corp (Summer 2024)..." rows={2} />
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="public-form" checked={isPublic} onChange={e => setIsPublic(e.target.checked)} className="rounded" />
            <Label htmlFor="public-form" className="cursor-pointer text-sm">Make this resume visible to employers</Label>
          </div>
          <Button data-testid="button-save-resume" className="w-full" onClick={handleSaveForm} disabled={saving || !title || !summary}>
            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null} Save Resume
          </Button>
        </div>
      )}

      {/* File upload mode */}
      {mode === "upload" && (
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label>Resume Title *</Label>
            <Input
              data-testid="input-upload-title"
              value={uploadTitle}
              onChange={e => setUploadTitle(e.target.value)}
              placeholder="e.g. My Résumé 2026"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Short Description (optional)</Label>
            <Input
              data-testid="input-upload-summary"
              value={uploadSummary}
              onChange={e => setUploadSummary(e.target.value)}
              placeholder="e.g. Full-stack developer with 2 years experience"
            />
          </div>

          {/* Drop zone */}
          <div
            data-testid="dropzone-resume"
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={e => {
              e.preventDefault();
              setDragOver(false);
              const file = e.dataTransfer.files[0];
              if (file) setSelectedFile(file);
            }}
            onClick={() => document.getElementById("file-input-resume")?.click()}
            className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
              dragOver ? "border-primary bg-primary/5" : "border-muted-foreground/30 hover:border-primary/50 hover:bg-muted/30"
            }`}
          >
            <input
              id="file-input-resume"
              type="file"
              className="hidden"
              onChange={e => setSelectedFile(e.target.files?.[0] || null)}
            />
            {selectedFile ? (
              <div className="space-y-1">
                <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center mx-auto">
                  <FileText className="w-5 h-5 text-blue-600" />
                </div>
                <p className="text-sm font-medium text-foreground">{selectedFile.name}</p>
                <p className="text-xs text-muted-foreground">{(selectedFile.size / 1024).toFixed(0)} KB</p>
                <button
                  type="button"
                  onClick={e => { e.stopPropagation(); setSelectedFile(null); }}
                  className="text-xs text-destructive hover:underline"
                >
                  Remove
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <Upload className="w-8 h-8 mx-auto text-muted-foreground/50" />
                <p className="text-sm font-medium">Drop your résumé here</p>
                <p className="text-xs text-muted-foreground">or click to browse — PDF, Word, or any format (max 20MB)</p>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <input type="checkbox" id="public-upload" checked={uploadIsPublic} onChange={e => setUploadIsPublic(e.target.checked)} className="rounded" />
            <Label htmlFor="public-upload" className="cursor-pointer text-sm">Make this resume visible to employers</Label>
          </div>
          <Button
            data-testid="button-save-upload"
            className="w-full"
            onClick={handleUploadSave}
            disabled={uploading || !uploadTitle || !selectedFile}
          >
            {uploading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Upload className="w-4 h-4 mr-2" />}
            {uploading ? "Uploading..." : "Upload & Save"}
          </Button>
        </div>
      )}
    </div>
  );
}
