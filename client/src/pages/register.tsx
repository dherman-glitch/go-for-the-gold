import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import { Loader2, GraduationCap, Building2 } from "lucide-react";

export default function RegisterPage() {
  const { login } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  // Student form
  const [sName, setSName] = useState("");
  const [sEmail, setSEmail] = useState("");
  const [sPassword, setSPassword] = useState("");
  const [sUniversity, setSUniversity] = useState("");
  const [sMajor, setSMajor] = useState("");
  const [sGradYear, setSGradYear] = useState("");
  const [sBio, setSBio] = useState("");

  // Company form
  const [cName, setCName] = useState("");
  const [cEmail, setCEmail] = useState("");
  const [cPassword, setCPassword] = useState("");
  const [cCompanyName, setCCompanyName] = useState("");
  const [cIndustry, setCIndustry] = useState("");
  const [cDescription, setCDescription] = useState("");
  const [cLocation, setCLocation] = useState("");
  const [cSize, setCSize] = useState("");
  const [cWebsite, setCWebsite] = useState("");

  const registerStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiRequest("POST", "/api/auth/register/student", {
        name: sName, email: sEmail, password: sPassword,
        university: sUniversity, major: sMajor, graduationYear: sGradYear, bio: sBio,
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message);
      }
      await login(sEmail, sPassword);
    } catch (err: any) {
      toast({ title: "Registration failed", description: err.message || "Something went wrong", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const registerCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiRequest("POST", "/api/auth/register/company", {
        name: cName, email: cEmail, password: cPassword,
        companyName: cCompanyName, industry: cIndustry, description: cDescription,
        location: cLocation, size: cSize, website: cWebsite,
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message);
      }
      await login(cEmail, cPassword);
    } catch (err: any) {
      toast({ title: "Registration failed", description: err.message || "Something went wrong", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-950 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="flex flex-col items-center mb-6">
          <div className="flex items-center gap-2 mb-1">
            <svg viewBox="0 0 32 32" width="28" height="28" fill="none" aria-label="Go for the Gold at All Times. logo">
              <rect width="32" height="32" rx="6" fill="#3b5bdb"/>
              <path d="M8 22V12h5c2.2 0 3.5 1.3 3.5 3.2 0 1.9-1.3 3.2-3.5 3.2H10v3.6H8zm2-5.2h2.8c1.1 0 1.7-.6 1.7-1.6s-.6-1.6-1.7-1.6H10v3.2zm7 5.2V12h4.2c3 0 4.8 1.8 4.8 5s-1.8 5-4.8 5H19zm2-1.6h2c1.8 0 2.8-1.2 2.8-3.4 0-2.2-1-3.4-2.8-3.4H21v6.8z" fill="white"/>
            </svg>
            <span className="text-2xl font-bold text-white tracking-tight">Go for the Gold at All Times.</span>
          </div>
          <p className="text-blue-200 text-sm">Create your account</p>
        </div>

        <Card className="shadow-2xl border-0 bg-white/95 backdrop-blur">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl font-bold text-center">Join Go for the Gold at All Times.</CardTitle>
            <CardDescription className="text-center">Choose how you want to use the platform</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="student">
              <TabsList className="grid grid-cols-2 mb-5">
                <TabsTrigger value="student" data-testid="tab-student" className="gap-2">
                  <GraduationCap className="w-4 h-4" /> Student
                </TabsTrigger>
                <TabsTrigger value="company" data-testid="tab-company" className="gap-2">
                  <Building2 className="w-4 h-4" /> Employer
                </TabsTrigger>
              </TabsList>

              {/* Student Registration */}
              <TabsContent value="student">
                <form onSubmit={registerStudent} className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label>Full Name *</Label>
                      <Input data-testid="input-student-name" value={sName} onChange={e => setSName(e.target.value)} placeholder="Jane Smith" required />
                    </div>
                    <div className="space-y-1">
                      <Label>Email *</Label>
                      <Input data-testid="input-student-email" type="email" value={sEmail} onChange={e => setSEmail(e.target.value)} placeholder="jane@university.edu" required />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label>Password *</Label>
                    <Input data-testid="input-student-password" type="password" value={sPassword} onChange={e => setSPassword(e.target.value)} placeholder="Min. 6 characters" required minLength={6} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label>University *</Label>
                      <Input data-testid="input-university" value={sUniversity} onChange={e => setSUniversity(e.target.value)} placeholder="MIT" required />
                    </div>
                    <div className="space-y-1">
                      <Label>Major *</Label>
                      <Input data-testid="input-major" value={sMajor} onChange={e => setSMajor(e.target.value)} placeholder="Computer Science" required />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label>Graduation Year *</Label>
                    <Select value={sGradYear} onValueChange={setSGradYear} required>
                      <SelectTrigger data-testid="select-grad-year">
                        <SelectValue placeholder="Select year" />
                      </SelectTrigger>
                      <SelectContent>
                        {["2025", "2026", "2027", "2028", "2029"].map(y => (
                          <SelectItem key={y} value={y}>{y}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label>Short Bio</Label>
                    <Textarea data-testid="input-student-bio" value={sBio} onChange={e => setSBio(e.target.value)} placeholder="Tell employers a bit about yourself..." rows={2} />
                  </div>
                  <Button data-testid="button-register-student" type="submit" className="w-full" disabled={loading || !sGradYear}>
                    {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                    Create Student Account
                  </Button>
                </form>
              </TabsContent>

              {/* Company Registration */}
              <TabsContent value="company">
                <form onSubmit={registerCompany} className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label>Your Name *</Label>
                      <Input data-testid="input-company-name" value={cName} onChange={e => setCName(e.target.value)} placeholder="John Doe" required />
                    </div>
                    <div className="space-y-1">
                      <Label>Work Email *</Label>
                      <Input data-testid="input-company-email" type="email" value={cEmail} onChange={e => setCEmail(e.target.value)} placeholder="john@acme.com" required />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label>Password *</Label>
                    <Input data-testid="input-company-password" type="password" value={cPassword} onChange={e => setCPassword(e.target.value)} placeholder="Min. 6 characters" required minLength={6} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label>Company Name *</Label>
                      <Input data-testid="input-company-company-name" value={cCompanyName} onChange={e => setCCompanyName(e.target.value)} placeholder="Acme Corp" required />
                    </div>
                    <div className="space-y-1">
                      <Label>Industry *</Label>
                      <Select value={cIndustry} onValueChange={setCIndustry} required>
                        <SelectTrigger data-testid="select-industry">
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                        <SelectContent>
                          {["Technology", "Finance", "Healthcare", "Education", "Retail", "Manufacturing", "Consulting", "Media", "Government", "Non-profit", "Other"].map(i => (
                            <SelectItem key={i} value={i}>{i}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label>Location *</Label>
                      <Input data-testid="input-location" value={cLocation} onChange={e => setCLocation(e.target.value)} placeholder="New York, NY" required />
                    </div>
                    <div className="space-y-1">
                      <Label>Company Size *</Label>
                      <Select value={cSize} onValueChange={setCSize} required>
                        <SelectTrigger data-testid="select-company-size">
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                        <SelectContent>
                          {["1-10", "11-50", "51-200", "201-500", "500+"].map(s => (
                            <SelectItem key={s} value={s}>{s} employees</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label>Company Description *</Label>
                    <Textarea data-testid="input-company-description" value={cDescription} onChange={e => setCDescription(e.target.value)} placeholder="Tell students about your company and culture..." rows={2} required />
                  </div>
                  <div className="space-y-1">
                    <Label>Website</Label>
                    <Input data-testid="input-website" value={cWebsite} onChange={e => setCWebsite(e.target.value)} placeholder="https://acme.com" type="url" />
                  </div>
                  <Button data-testid="button-register-company" type="submit" className="w-full" disabled={loading || !cIndustry || !cSize}>
                    {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                    Create Employer Account
                  </Button>
                </form>
              </TabsContent>
            </Tabs>

            <p className="text-sm text-center text-muted-foreground mt-4">
              Already have an account?{" "}
              <Link href="/login" className="text-primary font-medium hover:underline">Sign in</Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
