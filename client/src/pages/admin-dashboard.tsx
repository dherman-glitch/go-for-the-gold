import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  LogOut, Users, Building2, GraduationCap, Briefcase, Send, BarChart2,
  ShieldCheck, FileText, ChevronUp, ChevronDown, CheckCircle, XCircle,
  Loader2, AlertCircle
} from "lucide-react";

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("overview");

  const { data: stats } = useQuery({
    queryKey: ["/api/admin/stats"],
    queryFn: () => apiRequest("GET", "/api/admin/stats").then(r => r.json()),
  });

  const { data: allUsers = [] } = useQuery({
    queryKey: ["/api/admin/users"],
    queryFn: () => apiRequest("GET", "/api/users" as any).then(r => r.json()),
    enabled: false,
  });

  const { data: allCompanies = [] } = useQuery({
    queryKey: ["/api/companies/all"],
    queryFn: () => apiRequest("GET", "/api/companies/all").then(r => r.json()),
    enabled: activeTab === "companies",
  });

  const { data: allStudents = [] } = useQuery({
    queryKey: ["/api/students"],
    queryFn: () => apiRequest("GET", "/api/students").then(r => r.json()),
    enabled: activeTab === "students",
  });

  const { data: allJobs = [] } = useQuery({
    queryKey: ["/api/jobs/all"],
    queryFn: () => apiRequest("GET", "/api/jobs/all").then(r => r.json()),
    enabled: activeTab === "jobs",
  });

  const { data: allApplications = [] } = useQuery({
    queryKey: ["/api/applications/all"],
    queryFn: () => apiRequest("GET", "/api/applications/all").then(r => r.json()),
    enabled: activeTab === "applications",
  });

  const toggleUserStatus = useMutation({
    mutationFn: ({ id, currentStatus }: { id: number; currentStatus: string }) =>
      apiRequest("PATCH", `/api/admin/users/${id}/status`, { status: currentStatus === "active" ? "suspended" : "active" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/companies/all"] });
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      toast({ title: "Status updated" });
    },
  });

  const toggleJobStatus = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      apiRequest("PATCH", `/api/admin/jobs/${id}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/jobs/all"] });
      toast({ title: "Job status updated" });
    },
  });

  const appStatusColor = (status: string) => {
    if (status === "accepted") return "bg-green-100 text-green-700";
    if (status === "rejected") return "bg-red-100 text-red-700";
    if (status === "reviewed") return "bg-blue-100 text-blue-700";
    return "bg-yellow-100 text-yellow-700";
  };

  const navItems = [
    { id: "overview", icon: BarChart2, label: "Overview" },
    { id: "companies", icon: Building2, label: "Companies" },
    { id: "students", icon: GraduationCap, label: "Students" },
    { id: "jobs", icon: Briefcase, label: "Job Postings" },
    { id: "applications", icon: Send, label: "Applications" },
  ];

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
            <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center text-white text-sm font-bold">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <div className="text-sidebar-foreground text-sm font-medium">{user?.name}</div>
              <div className="text-sidebar-foreground/50 text-xs">Administrator</div>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-2 space-y-0.5">
          {navItems.map(item => (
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
        <div className="p-6 max-w-5xl mx-auto">

          {/* ── Overview ──────────────────────────────────────────────── */}
          {activeTab === "overview" && (
            <div>
              <div className="mb-6">
                <h1 className="text-xl font-bold">Admin Dashboard</h1>
                <p className="text-muted-foreground text-sm">Platform overview and activity monitoring</p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                {[
                  { label: "Total Users", value: stats?.totalUsers ?? "—", icon: Users, color: "text-blue-600 bg-blue-100" },
                  { label: "Companies", value: stats?.totalCompanies ?? "—", icon: Building2, color: "text-indigo-600 bg-indigo-100" },
                  { label: "Students", value: stats?.totalStudents ?? "—", icon: GraduationCap, color: "text-green-600 bg-green-100" },
                  { label: "Open Jobs", value: stats?.activeJobs ?? "—", icon: Briefcase, color: "text-amber-600 bg-amber-100" },
                  { label: "Total Applications", value: stats?.totalApplications ?? "—", icon: Send, color: "text-purple-600 bg-purple-100" },
                  { label: "Pending Review", value: stats?.pendingApplications ?? "—", icon: AlertCircle, color: "text-orange-600 bg-orange-100" },
                ].map(stat => (
                  <Card key={stat.label} data-testid={`stat-${stat.label.toLowerCase().replace(/ /g, "-")}`}>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${stat.color}`}>
                          <stat.icon className="w-4.5 h-4.5" />
                        </div>
                        <div>
                          <div className="text-2xl font-bold">{stat.value}</div>
                          <div className="text-xs text-muted-foreground">{stat.label}</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Quick Access</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-3">
                    {navItems.slice(1).map(item => (
                      <button
                        key={item.id}
                        data-testid={`quick-${item.id}`}
                        onClick={() => setActiveTab(item.id)}
                        className="flex items-center gap-2 p-3 rounded-lg border hover:bg-accent transition-colors text-sm font-medium text-left"
                      >
                        <item.icon className="w-4 h-4 text-primary" />
                        {item.label}
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* ── Companies ──────────────────────────────────────────────── */}
          {activeTab === "companies" && (
            <div>
              <div className="mb-5">
                <h1 className="text-xl font-bold">Companies</h1>
                <p className="text-muted-foreground text-sm">{allCompanies.length} registered employers</p>
              </div>
              {allCompanies.length === 0 ? (
                <Card><CardContent className="py-12 text-center text-muted-foreground">No companies registered yet.</CardContent></Card>
              ) : (
                <div className="space-y-3">
                  {allCompanies.map((c: any) => (
                    <Card key={c.id} data-testid={`card-company-${c.id}`}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-semibold text-sm">{c.name}</h3>
                              <Badge variant={c.status === "active" ? "default" : "destructive"} className="text-xs">
                                {c.status}
                              </Badge>
                            </div>
                            <div className="text-xs text-muted-foreground mt-0.5">{c.industry} · {c.location} · {c.size} employees</div>
                            <div className="text-xs text-muted-foreground mt-0.5">Contact: {c.contactName} &lt;{c.contactEmail}&gt;</div>
                            <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{c.description}</p>
                          </div>
                          <Button
                            size="sm"
                            variant={c.status === "active" ? "destructive" : "outline"}
                            data-testid={`button-toggle-company-${c.id}`}
                            className="text-xs flex-shrink-0"
                            onClick={() => toggleUserStatus.mutate({ id: c.userId, currentStatus: c.status })}
                            disabled={toggleUserStatus.isPending}
                          >
                            {c.status === "active" ? "Suspend" : "Reinstate"}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── Students ──────────────────────────────────────────────── */}
          {activeTab === "students" && (
            <div>
              <div className="mb-5">
                <h1 className="text-xl font-bold">Students</h1>
                <p className="text-muted-foreground text-sm">{allStudents.length} registered students</p>
              </div>
              {allStudents.length === 0 ? (
                <Card><CardContent className="py-12 text-center text-muted-foreground">No students registered yet.</CardContent></Card>
              ) : (
                <div className="space-y-3">
                  {allStudents.map((s: any) => (
                    <Card key={s.id} data-testid={`card-student-${s.id}`}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-semibold text-sm">{s.name}</h3>
                              <Badge variant={s.status === "active" ? "default" : "destructive"} className="text-xs">
                                {s.status}
                              </Badge>
                            </div>
                            <div className="text-xs text-muted-foreground mt-0.5">{s.university} · {s.major} · Class of {s.graduationYear}</div>
                            <div className="text-xs text-muted-foreground">{s.email}</div>
                          </div>
                          <Button
                            size="sm"
                            variant={s.status === "active" ? "destructive" : "outline"}
                            data-testid={`button-toggle-student-${s.id}`}
                            className="text-xs flex-shrink-0"
                            onClick={() => toggleUserStatus.mutate({ id: s.userId, currentStatus: s.status })}
                            disabled={toggleUserStatus.isPending}
                          >
                            {s.status === "active" ? "Suspend" : "Reinstate"}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── Jobs ──────────────────────────────────────────────────── */}
          {activeTab === "jobs" && (
            <div>
              <div className="mb-5">
                <h1 className="text-xl font-bold">All Job Postings</h1>
                <p className="text-muted-foreground text-sm">{allJobs.length} total postings</p>
              </div>
              {allJobs.length === 0 ? (
                <Card><CardContent className="py-12 text-center text-muted-foreground">No jobs posted yet.</CardContent></Card>
              ) : (
                <div className="space-y-3">
                  {allJobs.map((j: any) => (
                    <Card key={j.id} data-testid={`card-job-${j.id}`}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-semibold text-sm">{j.title}</h3>
                              <Badge variant={j.status === "open" ? "default" : j.status === "suspended" ? "destructive" : "secondary"} className="text-xs capitalize">
                                {j.status}
                              </Badge>
                            </div>
                            <div className="text-xs text-muted-foreground">{j.companyName} · {j.location} · {j.type}</div>
                            <div className="text-xs text-muted-foreground">Posted {new Date(j.createdAt).toLocaleDateString()}</div>
                          </div>
                          <Button
                            size="sm"
                            variant={j.status === "suspended" ? "outline" : "destructive"}
                            data-testid={`button-toggle-job-${j.id}`}
                            className="text-xs flex-shrink-0"
                            onClick={() => toggleJobStatus.mutate({ id: j.id, status: j.status === "suspended" ? "open" : "suspended" })}
                            disabled={toggleJobStatus.isPending}
                          >
                            {j.status === "suspended" ? "Restore" : "Suspend"}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── Applications ──────────────────────────────────────────── */}
          {activeTab === "applications" && (
            <div>
              <div className="mb-5">
                <h1 className="text-xl font-bold">All Applications</h1>
                <p className="text-muted-foreground text-sm">{allApplications.length} total applications</p>
              </div>
              {allApplications.length === 0 ? (
                <Card><CardContent className="py-12 text-center text-muted-foreground">No applications submitted yet.</CardContent></Card>
              ) : (
                <div className="space-y-2">
                  {allApplications.map((a: any) => (
                    <Card key={a.id} data-testid={`card-application-${a.id}`}>
                      <CardContent className="p-3">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-medium text-sm">{a.studentName}</span>
                              <span className="text-muted-foreground text-xs">→</span>
                              <span className="text-sm">{a.jobTitle}</span>
                            </div>
                            <div className="text-xs text-muted-foreground mt-0.5">{a.companyName} · {new Date(a.createdAt).toLocaleDateString()}</div>
                            {a.coverLetter && <p className="text-xs text-muted-foreground mt-1 line-clamp-1 italic">"{a.coverLetter}"</p>}
                          </div>
                          <div className={`flex-shrink-0 text-xs px-2.5 py-1 rounded-full font-medium capitalize ${appStatusColor(a.status)}`}>
                            {a.status}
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
    </div>
  );
}
