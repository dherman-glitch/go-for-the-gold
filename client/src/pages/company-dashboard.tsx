import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import {
  Briefcase, FileText, Users, LogOut, Plus, Building2, MapPin, GraduationCap,
  Calendar, Eye, CheckCircle, XCircle, Clock, Loader2, ChevronRight, Download, ExternalLink, Paperclip
} from "lucide-react";

export default function CompanyDashboard() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("jobs");
  const [jobDialogOpen, setJobDialogOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [applicantsDialogOpen, setApplicantsDialogOpen] = useState(false);

  const { data: company } = useQuery({
    queryKey: ["/api/companies/me", user?.id],
    queryFn: () => apiRequest("GET", `/api/companies/me/${user?.id}`).then(r => r.json()),
    enabled: !!user?.id,
  });

  const { data: jobs = [], isLoading: jobsLoading } = useQuery({
    queryKey: ["/api/jobs/company", company?.id],
    queryFn: () => apiRequest("GET", `/api/jobs/company/${company?.id}`).then(r => r.json()),
    enabled: !!company?.id,
  });

  const { data: publicResumes = [] } = useQuery({
    queryKey: ["/api/resumes/public"],
    queryFn: () => apiRequest("GET", "/api/resumes/public").then(r => r.json()),
  });

  const { data: applicants = [] } = useQuery({
    queryKey: ["/api/applications/job", selectedJob?.id],
    queryFn: () => apiRequest("GET", `/api/applications/job/${selectedJob?.id}`).then(r => r.json()),
    enabled: !!selectedJob?.id && applicantsDialogOpen,
  });

  const createJobMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/jobs", data).then(r => r.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/jobs/company", company?.id] });
      setJobDialogOpen(false);
      toast({ title: "Job posted successfully" });
    },
  });

  const toggleJobStatus = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      apiRequest("PATCH", `/api/jobs/${id}`, { status }).then(r => r.json()),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/jobs/company", company?.id] }),
  });

  const updateApplicationStatus = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      apiRequest("PATCH", `/api/applications/${id}`, { status }).then(r => r.json()),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/applications/job", selectedJob?.id] }),
  });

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
            <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-sm font-bold">
              {company?.name?.[0]?.toUpperCase() || user?.name?.[0]?.toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-sidebar-foreground text-sm font-medium truncate">{company?.name || user?.name}</div>
              <div className="text-sidebar-foreground/50 text-xs flex items-center gap-1">
                <Building2 className="w-3 h-3" /> Employer
              </div>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-2 space-y-0.5">
          {[
            { id: "jobs", icon: Briefcase, label: "Job Postings" },
            { id: "resumes", icon: FileText, label: "Student Resumes" },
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

          {/* ── Job Postings ──────────────────────────────────────────── */}
          {activeTab === "jobs" && (
            <div>
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h1 className="text-xl font-bold">Job Postings</h1>
                  <p className="text-muted-foreground text-sm">{jobs.length} positions posted</p>
                </div>
                <Dialog open={jobDialogOpen} onOpenChange={setJobDialogOpen}>
                  <DialogTrigger asChild>
                    <Button data-testid="button-post-job" size="sm" className="gap-1.5">
                      <Plus className="w-4 h-4" /> Post Job
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Post a New Job</DialogTitle>
                    </DialogHeader>
                    <JobForm companyId={company?.id} onSubmit={(data) => createJobMutation.mutate(data)} isPending={createJobMutation.isPending} />
                  </DialogContent>
                </Dialog>
              </div>

              {jobsLoading ? (
                <div className="flex justify-center py-16"><Loader2 className="animate-spin text-primary w-6 h-6" /></div>
              ) : jobs.length === 0 ? (
                <Card><CardContent className="py-12 text-center text-muted-foreground">
                  <Briefcase className="w-10 h-10 mx-auto mb-3 opacity-30" />
                  <p>No jobs posted yet. Post your first opening.</p>
                </CardContent></Card>
              ) : (
                <div className="space-y-3">
                  {jobs.map((job: any) => (
                    <Card key={job.id} data-testid={`card-job-${job.id}`}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <h3 className="font-semibold text-sm">{job.title}</h3>
                              <Badge variant={job.status === "open" ? "default" : "secondary"} className="text-xs">
                                {job.status}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
                              <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{job.location}</span>
                              <span>{job.type}</span>
                              {job.salary && <span className="text-green-700 font-medium">{job.salary}</span>}
                              <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{new Date(job.createdAt).toLocaleDateString()}</span>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1.5 line-clamp-2">{job.description}</p>
                          </div>
                          <div className="flex flex-col gap-2 flex-shrink-0">
                            <Button
                              size="sm"
                              variant="outline"
                              data-testid={`button-view-applicants-${job.id}`}
                              className="text-xs gap-1.5"
                              onClick={() => { setSelectedJob(job); setApplicantsDialogOpen(true); }}
                            >
                              <Users className="w-3.5 h-3.5" /> Applicants
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              data-testid={`button-toggle-job-${job.id}`}
                              className="text-xs"
                              onClick={() => toggleJobStatus.mutate({ id: job.id, status: job.status === "open" ? "closed" : "open" })}
                            >
                              {job.status === "open" ? "Close" : "Reopen"}
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── Student Resumes ──────────────────────────────────────── */}
          {activeTab === "resumes" && (
            <div>
              <div className="mb-5">
                <h1 className="text-xl font-bold">Student Resumes</h1>
                <p className="text-muted-foreground text-sm">{publicResumes.length} public resumes available</p>
              </div>
              {publicResumes.length === 0 ? (
                <Card><CardContent className="py-12 text-center text-muted-foreground">No student resumes published yet.</CardContent></Card>
              ) : (
                <div className="space-y-3">
                  {publicResumes.map((r: any) => {
                    const skills = (() => { try { return JSON.parse(r.skills); } catch { return []; } })();
                    return (
                      <Card key={r.id} data-testid={`card-resume-${r.id}`}>
                        <CardContent className="p-4">
                          <div className="flex items-start gap-3">
                            <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                              <GraduationCap className="w-4.5 h-4.5 text-blue-600" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="font-semibold text-sm">{r.studentName}</h3>
                                <span className="text-xs text-muted-foreground">·</span>
                                <span className="text-xs text-muted-foreground">{r.university}</span>
                                <span className="text-xs text-muted-foreground">·</span>
                                <span className="text-xs text-muted-foreground">{r.major}</span>
                              </div>
                              <p className="text-sm font-medium mt-0.5">{r.title}</p>
                              <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{r.summary}</p>
                              {skills.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-2">
                                  {skills.slice(0, 5).map((s: string) => (
                                    <span key={s} className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">{s}</span>
                                  ))}
                                  {skills.length > 5 && <span className="text-xs text-muted-foreground">+{skills.length - 5} more</span>}
                                </div>
                              )}
                              {r.fileName && r.fileUrl && (
                                <div className="flex items-center gap-3 mt-3 pt-3 border-t border-dashed">
                                  <Paperclip className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                                  <span className="text-xs text-muted-foreground truncate flex-1">{r.fileName}</span>
                                  <a
                                    href={r.fileUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 font-medium"
                                  >
                                    <ExternalLink className="w-3 h-3" />
                                    View
                                  </a>
                                  <a
                                    href={r.fileUrl + '/download'}
                                    className="inline-flex items-center gap-1 text-xs text-green-600 hover:text-green-800 font-medium"
                                  >
                                    <Download className="w-3 h-3" />
                                    Download
                                  </a>
                                </div>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Applicants Dialog */}
      <Dialog open={applicantsDialogOpen} onOpenChange={setApplicantsDialogOpen}>
        <DialogContent className="max-w-xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Applicants — {selectedJob?.title}</DialogTitle>
          </DialogHeader>
          {applicants.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-6">No applications yet for this position.</p>
          ) : (
            <div className="space-y-3">
              {applicants.map((app: any) => (
                <Card key={app.id} data-testid={`card-applicant-${app.id}`}>
                  <CardContent className="p-3">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="font-medium text-sm">{app.studentName}</div>
                        <div className="text-xs text-muted-foreground">{app.studentEmail}</div>
                        {app.university && <div className="text-xs text-muted-foreground">{app.university}</div>}
                        {app.coverLetter && <p className="text-xs text-muted-foreground mt-1 line-clamp-2 italic">"{app.coverLetter}"</p>}
                      </div>
                      <Select
                        value={app.status}
                        onValueChange={(v) => updateApplicationStatus.mutate({ id: app.id, status: v })}
                      >
                        <SelectTrigger className="w-32 text-xs h-8">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="reviewed">Reviewed</SelectItem>
                          <SelectItem value="accepted">Accepted</SelectItem>
                          <SelectItem value="rejected">Rejected</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ── Job Form ──────────────────────────────────────────────────────────────
function JobForm({ companyId, onSubmit, isPending }: { companyId: number; onSubmit: (data: any) => void; isPending: boolean }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [type, setType] = useState("");
  const [salary, setSalary] = useState("");
  const [deadline, setDeadline] = useState("");
  const [requirements, setRequirements] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      companyId,
      title,
      description,
      location,
      type,
      salary: salary || null,
      deadline: deadline || null,
      requirements: JSON.stringify(requirements.split("\n").filter(Boolean)),
      status: "open",
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="space-y-1.5">
        <Label>Job Title *</Label>
        <Input data-testid="input-job-title" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Software Engineer Intern" required />
      </div>
      <div className="space-y-1.5">
        <Label>Description *</Label>
        <Textarea data-testid="input-job-description" value={description} onChange={e => setDescription(e.target.value)} placeholder="Describe the role, team, and impact..." rows={3} required />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>Location *</Label>
          <Input data-testid="input-job-location" value={location} onChange={e => setLocation(e.target.value)} placeholder="Remote / New York, NY" required />
        </div>
        <div className="space-y-1.5">
          <Label>Job Type *</Label>
          <Select value={type} onValueChange={setType} required>
            <SelectTrigger data-testid="select-job-type"><SelectValue placeholder="Select" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="internship">Internship</SelectItem>
              <SelectItem value="co-op">Co-op</SelectItem>
              <SelectItem value="full-time">Full-time</SelectItem>
              <SelectItem value="part-time">Part-time</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>Salary / Compensation</Label>
          <Input data-testid="input-job-salary" value={salary} onChange={e => setSalary(e.target.value)} placeholder="$25/hr or $70k-$90k" />
        </div>
        <div className="space-y-1.5">
          <Label>Application Deadline</Label>
          <Input data-testid="input-job-deadline" type="date" value={deadline} onChange={e => setDeadline(e.target.value)} />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label>Requirements (one per line)</Label>
        <Textarea data-testid="input-job-requirements" value={requirements} onChange={e => setRequirements(e.target.value)} placeholder="Bachelor's in CS or related field&#10;1+ year Python experience&#10;Strong communication skills" rows={3} />
      </div>
      <Button data-testid="button-submit-job" type="submit" className="w-full" disabled={isPending || !type}>
        {isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null} Post Job
      </Button>
    </form>
  );
}
