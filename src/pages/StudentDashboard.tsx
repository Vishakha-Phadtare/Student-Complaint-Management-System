import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { getDepartments, createComplaint, getComplaintsByUserId } from "@/lib/firebaseService";
import { getUserById } from "@/lib/firebaseAuth";
import { testFirebaseConnection } from "@/lib/initFirebase";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { StatusBadge } from "@/components/StatusBadge";
import { LogOut, Plus, FileText, Loader2, CheckCircle2, Clock, AlertCircle, BarChart3, Wifi, WifiOff, Send } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const statConfig = [
  { key: "total", label: "Total", icon: BarChart3, gradient: "from-blue-500 to-blue-600", shadow: "shadow-blue-200/50", delay: "delay-100" },
  { key: "pending", label: "Pending", icon: AlertCircle, gradient: "from-amber-500 to-orange-500", shadow: "shadow-amber-200/50", delay: "delay-200" },
  { key: "inProgress", label: "In Progress", icon: Clock, gradient: "from-violet-500 to-purple-600", shadow: "shadow-violet-200/50", delay: "delay-300" },
  { key: "resolved", label: "Resolved", icon: CheckCircle2, gradient: "from-emerald-500 to-teal-600", shadow: "shadow-emerald-200/50", delay: "delay-400" },
];

export default function StudentDashboard() {
  const [complaints, setComplaints] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [studentProfile, setStudentProfile] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [firebaseConnected, setFirebaseConnected] = useState<boolean | null>(null);
  const [departmentsLoading, setDepartmentsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("file");
  const formRef = useRef<HTMLFormElement>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const userRole = localStorage.getItem("userRole");
    if (userRole === "admin") { navigate("/admin", { replace: true }); return; }
    if (!userRole || userRole !== "student") { navigate("/auth", { replace: true }); return; }
    fetchComplaints();
    fetchDepartments();
    fetchStudentProfile();
    checkFirebaseConnection();
    setLoading(false);
  }, [navigate]);

  const fetchComplaints = async () => {
    try {
      const userId = localStorage.getItem("userId");
      if (!userId) return;
      const data = await getComplaintsByUserId(userId);
      setComplaints(data);
    } catch (error) {
      console.error("Error fetching complaints:", error);
    }
  };

  const fetchDepartments = async () => {
    const defaultDepts = [
      { id: 'dept1', name: 'AI & DS' }, { id: 'dept2', name: 'Electrical' },
      { id: 'dept3', name: 'Mechatronics' }, { id: 'dept4', name: 'Civil & Infrastructure' },
      { id: 'dept5', name: 'Food Technology' }
    ];
    try {
      setDepartmentsLoading(true);
      const depts = await getDepartments();
      setDepartments(depts && depts.length > 0 ? depts : defaultDepts);
    } catch { setDepartments(defaultDepts); }
    finally { setDepartmentsLoading(false); }
  };

  const checkFirebaseConnection = async () => {
    try { setFirebaseConnected(await testFirebaseConnection()); }
    catch { setFirebaseConnected(false); }
  };

  const fetchStudentProfile = async () => {
    const userId = localStorage.getItem("userId");
    if (!userId) return;
    try {
      const profile = await getUserById(userId);
      setStudentProfile(profile ?? { year: Number(localStorage.getItem("userYear")), department_id: localStorage.getItem("departmentId") || undefined });
    } catch {
      setStudentProfile({ year: Number(localStorage.getItem("userYear")), department_id: localStorage.getItem("departmentId") || undefined });
    }
  };

  const handleSubmitComplaint = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const userId = localStorage.getItem("userId");

    if (!userId) {
      toast({ title: "Error", description: "User session not found. Please login again.", variant: "destructive" });
      setIsSubmitting(false);
      return;
    }

    const year = studentProfile?.year ?? Number(localStorage.getItem("userYear"));
    if (!year) {
      toast({ title: "Error", description: "Unable to determine your year from your profile.", variant: "destructive" });
      setIsSubmitting(false);
      return;
    }

    await createComplaint({ user_id: userId, title, description, year, department_id: studentProfile?.department_id || undefined, status: "Pending" });
    toast({ title: "Complaint Submitted! 🎉", description: "Your complaint has been submitted successfully." });
    formRef.current?.reset();
    fetchComplaints();
    setActiveTab("track");
    setIsSubmitting(false);
  };

  const signOut = () => { localStorage.clear(); navigate("/auth", { replace: true }); };

  const stats = {
    total: complaints.length,
    pending: complaints.filter(c => c.status === "Pending").length,
    inProgress: complaints.filter(c => c.status === "In Progress").length,
    resolved: complaints.filter(c => c.status === "Resolved").length,
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-violet-50">
        <div className="text-center animate-fade-in">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center shadow-lg animate-pulse">
            <Loader2 className="h-8 w-8 text-white animate-spin" />
          </div>
          <p className="text-muted-foreground font-medium">Loading your dashboard…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-violet-50/30">

      {/* ── Navbar ── */}
      <nav className="sticky top-0 z-30 border-b bg-white/80 backdrop-blur-md shadow-sm">
        <div className="container mx-auto px-4 py-3.5 flex justify-between items-center">
          <div className="flex items-center gap-3 animate-slide-in-left">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center shadow-md">
              <FileText className="h-4 w-4 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight gradient-text">Student Portal</h1>
              <p className="text-xs text-muted-foreground leading-none">
                Welcome, <span className="font-semibold text-foreground">{localStorage.getItem("userName") || "Student"}</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 animate-slide-in-right">
            {firebaseConnected !== null && (
              <div className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium transition-all duration-300
                ${firebaseConnected ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'}`}>
                {firebaseConnected
                  ? <><Wifi className="h-3 w-3" /> Live</>
                  : <><WifiOff className="h-3 w-3" /> Offline</>}
              </div>
            )}
            <Button
              onClick={signOut}
              variant="outline"
              size="sm"
              className="group gap-2 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-all duration-200"
            >
              <LogOut className="h-3.5 w-3.5 group-hover:rotate-12 transition-transform duration-200" />
              Logout
            </Button>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">

        {/* ── Stats Grid ── */}
        <div className="grid gap-4 md:grid-cols-4 mb-8">
          {statConfig.map((s) => {
            const Icon = s.icon;
            const value = stats[s.key as keyof typeof stats];
            return (
              <div key={s.key} className={`animate-fade-in ${s.delay}`}>
                <Card className={`
                  relative overflow-hidden border-0 shadow-md cursor-default
                  hover:-translate-y-1.5 hover:shadow-xl ${s.shadow}
                  transition-all duration-300 group
                `}>
                  <div className={`absolute inset-0 bg-gradient-to-br ${s.gradient} opacity-100`} />
                  <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <CardContent className="relative z-10 pt-5 pb-4">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-xs font-semibold text-white/80 uppercase tracking-wider">{s.label}</p>
                      <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center
                                      group-hover:scale-110 group-hover:bg-white/30 transition-all duration-300">
                        <Icon className="h-4 w-4 text-white" />
                      </div>
                    </div>
                    <div className="text-3xl font-extrabold text-white animate-count-up">{value}</div>
                  </CardContent>
                </Card>
              </div>
            );
          })}
        </div>

        {/* ── Main Tabs ── */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-5 animate-fade-in delay-500">
          <TabsList className="bg-white/80 border shadow-sm p-1 h-auto">
            <TabsTrigger
              value="file"
              className="gap-2 px-5 py-2.5 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-primary data-[state=active]:text-white data-[state=active]:shadow-md transition-all duration-200 rounded-md"
            >
              <Plus className="h-4 w-4" />
              File Complaint
            </TabsTrigger>
            <TabsTrigger
              value="track"
              className="gap-2 px-5 py-2.5 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-primary data-[state=active]:text-white data-[state=active]:shadow-md transition-all duration-200 rounded-md"
            >
              <FileText className="h-4 w-4" />
              My Complaints
              {complaints.length > 0 && (
                <span className="ml-1 bg-white/30 text-current text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                  {complaints.length}
                </span>
              )}
            </TabsTrigger>
          </TabsList>

          {/* ── File Complaint Tab ── */}
          <TabsContent value="file" className="animate-fade-in">
            <Card className="border-0 shadow-lg bg-white/90 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-primary flex items-center justify-center shadow-md">
                    <Plus className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">File a New Complaint</CardTitle>
                    <CardDescription>Submit your complaint and track its progress</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <form ref={formRef} onSubmit={handleSubmitComplaint} className="space-y-5">
                  <div className="space-y-1.5">
                    <Label htmlFor="title" className="text-sm font-medium">Complaint Title</Label>
                    <Input
                      id="title"
                      name="title"
                      placeholder="Brief description of your complaint"
                      required
                      className="h-11 input-animated hover:border-primary/50 transition-all duration-200"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="description" className="text-sm font-medium">Detailed Description</Label>
                    <Textarea
                      id="description"
                      name="description"
                      placeholder="Provide detailed information about your complaint…"
                      rows={5}
                      required
                      className="input-animated resize-none hover:border-primary/50 transition-all duration-200"
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="gap-2 h-11 px-8 bg-gradient-to-r from-blue-500 to-primary hover:from-blue-600 hover:to-primary/90 border-0 shadow-md hover:shadow-blue-300/40 hover:shadow-lg transition-all duration-200 font-medium"
                  >
                    {isSubmitting ? (
                      <><Loader2 className="h-4 w-4 animate-spin" /> Submitting…</>
                    ) : (
                      <><Send className="h-4 w-4" /> Submit Complaint</>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── Track Complaints Tab ── */}
          <TabsContent value="track" className="animate-fade-in">
            <Card className="border-0 shadow-lg bg-white/90 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-md">
                    <FileText className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Your Complaints</CardTitle>
                    <CardDescription>Track the status of your submitted complaints</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {complaints.length === 0 ? (
                    <div className="text-center py-16 animate-fade-in">
                      <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-muted flex items-center justify-center">
                        <FileText className="h-8 w-8 text-muted-foreground/50" />
                      </div>
                      <p className="font-medium text-muted-foreground">No complaints yet</p>
                      <p className="text-sm text-muted-foreground/70 mt-1">Switch to the "File Complaint" tab to get started.</p>
                    </div>
                  ) : (
                    complaints.map((complaint, index) => (
                      <div
                        key={`complaint-${complaint.id || index}`}
                        className={`group relative rounded-xl border bg-white p-4 shadow-sm
                                    hover:shadow-md hover:-translate-y-0.5 hover:border-primary/30
                                    transition-all duration-250 cursor-default
                                    animate-fade-in`}
                        style={{ animationDelay: `${index * 60}ms` }}
                      >
                        {/* Left accent bar */}
                        <div className={`absolute left-0 top-3 bottom-3 w-1 rounded-r-full transition-all duration-300 group-hover:top-0 group-hover:bottom-0
                          ${complaint.status === 'Resolved' ? 'bg-emerald-500' : complaint.status === 'In Progress' ? 'bg-amber-500' : 'bg-red-500'}`} />

                        <div className="flex justify-between items-start pl-3">
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-base mb-1 group-hover:text-primary transition-colors duration-200 truncate">
                              {complaint.title}
                            </h3>
                            <p className="text-sm text-muted-foreground mb-2 line-clamp-2">{complaint.description}</p>
                            <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                              {complaint.department?.name && (
                                <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full border border-blue-100">
                                  {complaint.department.name}
                                </span>
                              )}
                              <span className="bg-slate-50 px-2 py-0.5 rounded-full border border-slate-100">
                                Filed: {new Date(complaint.created_at).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                          <div className="ml-3 flex-shrink-0">
                            <StatusBadge status={complaint.status} />
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
