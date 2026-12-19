import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getDepartments, getComplaints, updateComplaintStatus } from "@/lib/firebaseService";
import { getUserById, User } from "@/lib/firebaseAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { StatusBadge } from "@/components/StatusBadge";
import { LogOut, Filter, TrendingUp, Clock, CheckCircle, AlertTriangle, BarChart3, PieChart, Download, RefreshCw, Info, Menu } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart as RechartsPieChart, Pie, Cell } from "recharts";
import { LayoutDashboard, FileText, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import UsersPage from "./UsersPage";



export default function AdminDashboard() {
  const [activePage, setActivePage] = useState("dashboard");
  const [complaints, setComplaints] = useState<any[]>([]);
  const [filteredComplaints, setFilteredComplaints] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [filterDepartment, setFilterDepartment] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();
  const [filterYear, setFilterYear] = useState<string>("all");

  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [studentNames, setStudentNames] = useState<Record<string, string>>({});
  const [selectedStudentProfile, setSelectedStudentProfile] = useState<User | null>(null);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [studentDialogOpen, setStudentDialogOpen] = useState(false);
  const [studentDetailsLoading, setStudentDetailsLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [complaintTab, setComplaintTab] = useState<'all' | 'pending' | 'in-progress' | 'resolved'>('all');

  const itemsPerPage = 10;
  const userRole = localStorage.getItem("userRole");


  

  useEffect(() => {
    fetchData();
  }, []);

  const getLocalUser = (userId: string): User | null => {
    try {
      const profiles = JSON.parse(localStorage.getItem('complaints_profiles') || '[]');
      return profiles.find((profile: any) => profile.id === userId) || null;
    } catch {
      return null;
    }
  };

  const loadStudentNames = async (complaintList: any[]) => {
    const ids = Array.from(new Set(complaintList.map((c) => c.user_id).filter(Boolean)));
    const names: Record<string, string> = {};

    await Promise.all(ids.map(async (userId) => {
      try {
        const user = await getUserById(userId);
        if (user?.name) {
          names[userId] = user.name;
          return;
        }
      } catch (_error) {
        // ignore and fallback to local storage
      }

      const localUser = getLocalUser(userId);
      names[userId] = localUser?.name || userId;
    }));

    setStudentNames(names);
  };

  const fetchData = async () => {
    const data = await getComplaints();
    setComplaints(data);
    loadStudentNames(data);
  };

  // 🔍 Search Filter
const filtered = complaints.filter((c) =>
  (
    c.title +
    c.description +
    c.status +
    c.department.name +
    c.year
  )
    .toLowerCase()
    .includes(search.toLowerCase())
);

  // 📄 Pagination
  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentData = filtered.slice(indexOfFirst, indexOfLast);

  const totalPages = Math.ceil(filtered.length / itemsPerPage);

  const displayedComplaints = filteredComplaints.filter((complaint) => {
    if (complaintTab === 'all') return true;
    if (complaintTab === 'pending') return complaint.status === 'Pending';
    if (complaintTab === 'in-progress') return complaint.status === 'In Progress';
    if (complaintTab === 'resolved') return complaint.status === 'Resolved';
    return true;
  });

  // 🎨 Status Badge
  const getStatusColor = (status: string) => {
    if (status === "Pending") return "bg-red-500";
    if (status === "In Progress") return "bg-yellow-500";
    if (status === "Resolved") return "bg-green-500";
    return "bg-gray-400";
  };



  useEffect(() => {
    const userRole = localStorage.getItem("userRole");
    if (userRole !== "admin" && userRole !== "teacher") {
      navigate("/auth", { replace: true });
      return;
    }

    fetchComplaints();
    fetchDepartments();
    setLoading(false);
  }, [navigate]);

  useEffect(() => {
    applyFilters();
  }, [complaints, filterDepartment, filterStatus, filterYear]);

  const fetchComplaints = async () => {
    try {
      const complaints = await getComplaints();
      console.log('Admin - Fetched complaints:', complaints);
      setComplaints(complaints);
      loadStudentNames(complaints);
    } catch (error) {
      console.error("Error fetching complaints:", error);
      toast({
        title: "Error",
        description: "Failed to load complaints",
        variant: "destructive",
      });
    }
  };

  const fetchDepartments = async () => {
    try {
      const depts = await getDepartments();
      console.log('Admin - Fetched departments:', depts);
      setDepartments(depts);
    } catch (error) {
      console.error("Error fetching departments:", error);
    }
  };

  const getDepartmentName = (departmentId?: string) => {
    return departments.find((dept) => dept.id === departmentId)?.name || "N/A";
  };

  const formatComplaintYear = (year?: string | number | null): string => {
    // This should ideally come from a shared utility
    const years: Record<number, string> = { 1: "First Year", 2: "Second Year", 3: "Third Year", 4: "Final Year" };
    return years[Number(year)] || "Unknown";
  };

  const handleStudentClick = async (complaint: any) => {
    setSelectedStudentId(complaint.user_id);
    setStudentDialogOpen(true);
    setStudentDetailsLoading(true);

    try {
      const user = await getUserById(complaint.user_id);
      setSelectedStudentProfile(user);
    } catch (error) {
      console.error("Error fetching student profile:", error);
      setSelectedStudentProfile(null);
    } finally {
      setStudentDetailsLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...complaints];
    console.log(complaints);
    if (filterDepartment !== "all") {
      filtered = filtered.filter((c) => c.department_id === filterDepartment);
    }

    if (filterStatus !== "all") {
      filtered = filtered.filter((c) => c.status === filterStatus);
    }

    // if (filterYear !== "all") {
    //   filtered = filtered.filter((c) => c.year === filterYear);
    // }
    if (filterYear !== "all") {
      filtered = filtered.filter(
        (c) => c.year && c.year.toString() === filterYear
      );
    }
    setFilteredComplaints(filtered);
  };

  const handleStatusUpdate = async (
    complaintId: string,
    newStatus: "Pending" | "In Progress" | "Resolved"
  ) => {
    try {
      await updateComplaintStatus(complaintId, newStatus);
      toast({
        title: "Success",
        description: "Complaint status updated successfully.",
      });
      fetchComplaints();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update complaint status",
        variant: "destructive",
      });
    }
  };

  const signOut = () => {
    localStorage.clear();
    navigate("/admin-login", { replace: true });
  };

  const exportData = () => {
    const csvContent = [
      ['Student Name', 'Title', 'Report', 'Status', 'Year', 'Department', 'Created Date'],
      ...complaints.map(c => [
        studentNames[c.user_id] || c.name || 'Student',
        c.title,
        `"${String(c.description || '').replace(/"/g, '""')}"`,
        c.status,
        c.year != null ? formatComplaintYear(c.year) : 'N/A',
        c.department?.name || 'N/A',
        new Date(c.created_at).toLocaleDateString()
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'complaints_export.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportReportData = () => {
    const csvContent = [
      ['Student Name', 'Title', 'Report', 'Department', 'Status', 'Year', 'Date'],
      ...complaints.map(c => [
        studentNames[c.user_id] || c.name || 'Student',
        c.title,
        `"${String(c.description || '').replace(/"/g, '""')}"`,
        c.department?.name || 'N/A',
        c.status,
        c.year != null ? formatComplaintYear(c.year) : 'N/A',
        new Date(c.created_at).toLocaleDateString()
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'reports_export.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const stats = {
    total: complaints.length,
    pending: complaints.filter((c) => c.status === "Pending").length,
    inProgress: complaints.filter((c) => c.status === "In Progress").length,
    resolved: complaints.filter((c) => c.status === "Resolved").length,
  };



  // Advanced analytics
  const departmentStats = [
    { name: 'AI & DS', id: 'dept1' },
    { name: 'Electrical', id: 'dept2' },
    { name: 'Mechatronics', id: 'dept3' },
    { name: 'Civil & Infrastructure', id: 'dept4' },
    { name: 'Food Technology', id: 'dept5' }
  ].map(dept => {
    const deptComplaints = complaints.filter(c => c.department_id === dept.id);
    return {
      name: dept.name,
      total: deptComplaints.length,
      pending: deptComplaints.filter(c => c.status === "Pending").length,
      resolved: deptComplaints.filter(c => c.status === "Resolved").length,
      percentage: complaints.length > 0 ? Math.round((deptComplaints.length / complaints.length) * 100) : 0
    };
  });



  const recentComplaints = complaints
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5);

  const resolutionRate = stats.total > 0 ? Math.round((stats.resolved / stats.total) * 100) : 0;
  const avgResolutionTime = "2.3 days"; // Mock data
  const todayComplaints = complaints.filter(c =>
    new Date(c.created_at).toDateString() === new Date().toDateString()
  ).length;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50">
        <div className="text-center animate-fade-in">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center shadow-lg animate-pulse">
            <svg className="animate-spin h-8 w-8 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg>
          </div>
          <p className="text-muted-foreground font-medium">Loading admin panel…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex">

      <div className={`fixed left-0 top-0 bottom-0 z-20 vishu text-white transition-all duration-300 flex flex-col ${sidebarOpen ? 'w-64' : 'w-0 overflow-hidden'}`}>

        {/* Logo */}
        <div className="p-5 border-b border-white/10 flex items-center gap-3 flex-shrink-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-400 to-violet-500 flex items-center justify-center shadow-md flex-shrink-0">
            <LayoutDashboard size={16} className="text-white" />
          </div>
          <span className="text-sm font-bold leading-tight whitespace-nowrap">Student Complaint<br/>System</span>
        </div>

        {/* User badge */}
        <div className="px-4 py-3 border-b border-white/10 flex items-center gap-3 flex-shrink-0">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-violet-500 flex items-center justify-center text-sm font-bold flex-shrink-0">
            {(localStorage.getItem('userName') || 'A')[0].toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate">{localStorage.getItem('userName') || 'Admin'}</p>
            <p className="text-xs text-white/50 capitalize">{userRole}</p>
          </div>
          <div className="ml-auto w-2 h-2 rounded-full bg-emerald-400 animate-pulse flex-shrink-0" />
        </div>

        {/* Nav Menu */}
        <div className="flex-1 p-3 space-y-1 overflow-y-auto">
          {[
            { key: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
            { key: 'complaints', label: 'Complaints', Icon: FileText },
            { key: 'users', label: userRole === 'teacher' ? 'Add Students' : 'Users', Icon: Users, roles: ['admin','teacher'] },
            { key: 'reports', label: 'Reports', Icon: BarChart3 },
          ].filter(item => !item.roles || item.roles.includes(userRole || '')).map(({ key, label, Icon }) => (
            <button
              key={key}
              onClick={() => setActivePage(key)}
              className={`sidebar-item text-white/80 hover:text-white ${
                activePage === key ? 'active text-white' : ''
              }`}
            >
              <Icon size={17} className="flex-shrink-0" />
              <span className="whitespace-nowrap">{label}</span>
            </button>
          ))}
        </div>

        {/* Sign out at bottom */}
        <div className="p-3 border-t border-white/10 flex-shrink-0">
          <button
            onClick={signOut}
            className="sidebar-item text-white/60 hover:text-red-400 w-full"
          >
            <LogOut size={17} className="flex-shrink-0" />
            <span className="whitespace-nowrap">Sign Out</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className={`flex-1 h-screen overflow-y-auto bg-gradient-to-br from-slate-50 via-blue-50/20 to-violet-50/20 transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-0'}`}>

        {/* Navbar */}
        <nav className="sticky top-0 z-20 border-b bg-white/80 backdrop-blur-md shadow-sm">
          <div className="px-6 py-3.5 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                className="p-2 hover:bg-primary/10 hover:border-primary/30 transition-all duration-200 group"
                onClick={() => setSidebarOpen((prev) => !prev)}
              >
                <Menu className="h-4 w-4 group-hover:scale-110 transition-transform duration-200" />
              </Button>
              <div>
                <h1 className="text-xl font-bold leading-tight gradient-text">
                  {userRole === "teacher" ? "Teacher Portal" : "Admin Portal"}
                </h1>
                <p className="text-xs text-muted-foreground">
                  Welcome back, <span className="font-semibold text-foreground">{localStorage.getItem("userName") || "Administrator"}</span>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button
                onClick={() => { fetchComplaints(); fetchDepartments(); }}
                variant="ghost"
                size="sm"
                className="gap-2 text-muted-foreground hover:text-foreground"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Refresh
              </Button>
              <Button
                onClick={signOut}
                variant="outline"
                size="sm"
                className="gap-2 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-all duration-200 group"
              >
                <LogOut className="h-3.5 w-3.5 group-hover:rotate-12 transition-transform duration-200" />
                Logout
              </Button>
            </div>
          </div>
        </nav>

        {/* Your Existing Content */}
        <div className="px-6 py-8">



          <div className="container mx-auto px-4 py-8">

{activePage === "dashboard" && (
  <>
    {/* Stats + Charts + Recent Complaints */}

     <div className="grid gap-4 md:grid-cols-4 mb-8">
              {[
                { label:'Total Complaints', value: stats.total, sub: `+${todayComplaints} today`, Icon: BarChart3, grad:'from-blue-500 to-blue-600', shadow:'shadow-blue-200/50', delay:'delay-100' },
                { label:'Pending', value: stats.pending, sub: `${stats.total>0?Math.round((stats.pending/stats.total)*100):0}% of total`, Icon: Clock, grad:'from-amber-500 to-orange-500', shadow:'shadow-amber-200/50', delay:'delay-200' },
                { label:'In Progress', value: stats.inProgress, sub: `${stats.total>0?Math.round((stats.inProgress/stats.total)*100):0}% of total`, Icon: TrendingUp, grad:'from-violet-500 to-purple-600', shadow:'shadow-violet-200/50', delay:'delay-300' },
                { label:'Resolved', value: stats.resolved, sub: `${resolutionRate}% resolution rate`, Icon: CheckCircle, grad:'from-emerald-500 to-teal-600', shadow:'shadow-emerald-200/50', delay:'delay-400' },
              ].map(({ label, value, sub, Icon, grad, shadow, delay }) => (
                <div key={label} className={`animate-fade-in ${delay}`}>
                  <Card className={`relative overflow-hidden border-0 shadow-md hover:-translate-y-1.5 hover:shadow-xl ${shadow} transition-all duration-300 group cursor-default`}>
                    <div className={`absolute inset-0 bg-gradient-to-br ${grad}`} />
                    <div className="absolute inset-0 bg-white/0 group-hover:bg-white/10 transition-all duration-300" />
                    <CardHeader className="relative z-10 pb-2">
                      <CardTitle className="text-xs font-semibold text-white/80 uppercase tracking-wider flex items-center justify-between">
                        {label}
                        <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center group-hover:scale-110 group-hover:bg-white/30 transition-all duration-300">
                          <Icon className="h-4 w-4 text-white" />
                        </div>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="relative z-10 pt-0">
                      <div className="text-3xl font-extrabold text-white">{value}</div>
                      <p className="text-xs text-white/70 mt-1">{sub}</p>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
             {/* Analytics Section */}
            <div className="grid gap-6 md:grid-cols-2 mb-8">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <BarChart3 className="mr-2 h-5 w-5" />
                    Department Analytics
                  </CardTitle>
                  <CardDescription>Complaint distribution by department</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={departmentStats}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" fontSize={12} />
                      <YAxis fontSize={12} />
                      <Tooltip />
                      <Bar dataKey="total" fill="#3b82f6" name="Total" />
                      <Bar dataKey="pending" fill="#f59e0b" name="Pending" />
                      <Bar dataKey="resolved" fill="#10b981" name="Resolved" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <PieChart className="mr-2 h-5 w-5" />
                    Status Distribution
                  </CardTitle>
                  <CardDescription>Complaint status breakdown</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <RechartsPieChart>
                      <Pie
                        data={[
                          { name: 'Pending', value: stats.pending, fill: '#f59e0b' },
                          { name: 'In Progress', value: stats.inProgress, fill: '#8b5cf6' },
                          { name: 'Resolved', value: stats.resolved, fill: '#10b981' }
                        ]}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {[
                          { name: 'Pending', value: stats.pending, fill: '#f59e0b' },
                          { name: 'In Progress', value: stats.inProgress, fill: '#8b5cf6' },
                          { name: 'Resolved', value: stats.resolved, fill: '#10b981' }
                        ].map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </RechartsPieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
  </>
)}

{activePage === "complaints" && (
  <>
    {/* Full complaints list + filters */}
     {/* Recent Activity */}
            <Card className="mb-8">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <AlertTriangle className="mr-2 h-5 w-5" />
                  Recent Complaints
                </CardTitle>
                <CardDescription>Latest 5 complaints submitted</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentComplaints.length === 0 ? (
                    <p className="text-center text-muted-foreground py-4">No recent complaints</p>
                  ) : (
                    recentComplaints.map((complaint) => (
                      <div key={complaint.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex-1">
                          <h4 className="font-medium">{complaint.title}</h4>
                          <p className="text-sm text-muted-foreground">
                            {complaint.department_id ?
                              (complaint.department_id === 'dept1' ? 'AI & DS' :
                                complaint.department_id === 'dept2' ? 'Electrical' :
                                  complaint.department_id === 'dept3' ? 'Mechatronics' :
                                    complaint.department_id === 'dept4' ? 'Civil & Infrastructure' :
                                      complaint.department_id === 'dept5' ? 'Food Technology' : 'Unknown')
                              : 'No Department'} • {new Date(complaint.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        <StatusBadge status={complaint.status} />
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Manage Complaints</CardTitle>
                      <CardDescription>View and update complaint statuses</CardDescription>
                    </div>
                    <Filter className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {[{v:'all',l:'All'},{v:'pending',l:'Pending'},{v:'in-progress',l:'In Progress'},{v:'resolved',l:'Resolved'}].map(({v,l})=>(
                      <button
                        key={v}
                        type="button"
                        onClick={() => setComplaintTab(v as any)}
                        className={`rounded-full px-4 py-1.5 text-sm font-medium transition-all duration-200 ${
                          complaintTab === v
                            ? 'bg-gradient-to-r from-blue-500 to-primary text-white shadow-md shadow-blue-200/50 scale-105'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200 hover:scale-105'
                        }`}
                      >
                        {l}
                      </button>
                    ))}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-4 mb-6">
                  <Select value={filterDepartment} onValueChange={setFilterDepartment}>
                    <SelectTrigger className="w-[200px]">
                      <SelectValue placeholder="Filter by department" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Departments</SelectItem>
                      {departments.filter(dept => dept && dept.id).map((dept, index) => (
                        <SelectItem key={`admin-dept-${dept.id}-${index}`} value={dept.id}>
                          {dept.name}
                        </SelectItem>
                      ))}
                    </SelectContent>

                  </Select>
                  <Select value={filterYear} onValueChange={setFilterYear}>
                    <SelectTrigger className="w-[200px]">
                      <SelectValue placeholder="Filter by year" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Years</SelectItem>
                      <SelectItem value="1">First Year</SelectItem>
                      <SelectItem value="2">Second Year</SelectItem>
                      <SelectItem value="3">Third Year</SelectItem>
                      <SelectItem value="4">Final Year</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={filterStatus} onValueChange={setFilterStatus}>
                    <SelectTrigger className="w-[200px]">
                      <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="Pending">Pending</SelectItem>
                      <SelectItem value="In Progress">In Progress</SelectItem>
                      <SelectItem value="Resolved">Resolved</SelectItem>
                    </SelectContent>
                  </Select>

                  <Button onClick={exportData} variant="outline">
                    <Download className="mr-2 h-4 w-4" />
                    Export CSV
                  </Button>
                  {/* 
              <Button onClick={fetchComplaints} variant="outline">
                <RefreshCw className="mr-2 h-4 w-4" />
                Refresh
              </Button> */}
                  <Button onClick={() => {
                    setFilterDepartment("all");
                    setFilterStatus("all");
                    setFilterYear("all");
                  }}>
                    Clear Filters
                  </Button>

                  {/* <Button onClick={() => {
                // Create test complaint
                const testComplaint = {
                  user_id: 'test_user',
                  title: 'Test Complaint with AI & DS',
                  description: 'Testing department mapping',
                  department_id: 'dept1',
                  status: 'Pending' as const
                };
                
                const data = localStorage.getItem('complaints_data');
                const complaints = data ? JSON.parse(data) : [];
                const id = 'test_' + Date.now();
                
                complaints.push({
                  id,
                  ...testComplaint,
                  created_at: new Date().toISOString(),
                  updated_at: new Date().toISOString()
                });
                
                localStorage.setItem('complaints_data', JSON.stringify(complaints));
                fetchComplaints();
              }} variant="outline">
                Add Test
              </Button> */}
                </div>

                <div className="space-y-4">
                  {displayedComplaints.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">
                      No complaints found matching the filters.
                    </p>
                  ) : (
                    displayedComplaints.map((complaint, index) => (
                      <div
                        key={`complaint-${complaint.id || index}`}
                        className={`group relative rounded-xl border bg-white shadow-sm
                          hover:shadow-md hover:-translate-y-0.5 hover:border-primary/25
                          transition-all duration-250 animate-fade-in`}
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        {/* Status accent bar */}
                        <div className={`absolute left-0 top-3 bottom-3 w-1 rounded-r-full transition-all duration-300 group-hover:top-0 group-hover:bottom-0
                          ${ complaint.status==='Resolved' ? 'bg-emerald-500' : complaint.status==='In Progress' ? 'bg-amber-500' : 'bg-red-500' }`}
                        />
                        <CardContent className="pt-6 pl-5">
                          <div className="flex justify-between items-start gap-4">
                            <div className="flex-1 space-y-3">
                              <div className="flex items-start justify-between">
                                <h3 className="font-semibold text-lg">{complaint.title}</h3>
                                {complaint.department_id && (
                                  <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full font-medium">
                                    {complaint.department_id === 'dept1' ? 'AI & DS' :
                                      complaint.department_id === 'dept2' ? 'Electrical' :
                                        complaint.department_id === 'dept3' ? 'Mechatronics' :
                                          complaint.department_id === 'dept4' ? 'Civil & Infrastructure' :
                                            complaint.department_id === 'dept5' ? 'Food Technology' : 'Unknown'}
                                  </span>
                                )}

                              </div>
                              {complaint.year != null && (
                                <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full font-medium">
                                  {formatComplaintYear(complaint.year)}
                                </span>
                              )}
                              <p className="text-sm text-muted-foreground">
                                {complaint.description}
                              </p>
                              <div className="flex flex-wrap gap-3 text-xs">
                                <button
                                  type="button"
                                  onClick={() => handleStudentClick(complaint)}
                                  title="View student information"
                                  className="inline-flex items-center gap-2 px-2 py-1 bg-blue-100 text-blue-800 rounded text-left hover:bg-blue-200"
                                >
                                  <span>{studentNames[complaint.user_id] || complaint.name || "Student"}</span>
                                  <Info className="h-4 w-4" />
                                </button>
                                <span className="px-2 py-1 bg-gray-100 rounded text-gray-600">
                                  Filed: {new Date(complaint.created_at).toLocaleDateString()}
                                </span>
                                {!complaint.department_id && (
                                  <span className="px-2 py-1 bg-orange-100 text-orange-800 rounded">
                                    No Department
                                  </span>
                                )}
                                {complaint.year == null && (
                                  <span className="px-2 py-1 bg-orange-100 text-orange-800 rounded">
                                    YEAR
                                  </span>
                                )}
                              </div>

                            </div>
                            <div className="flex flex-col gap-2 items-end min-w-[180px]">
                              <StatusBadge status={complaint.status} />
                              <Select
                                value={complaint.status}
                                onValueChange={(value) =>
                                  handleStatusUpdate(
                                    complaint.id,
                                    value as "Pending" | "In Progress" | "Resolved"
                                  )
                                }
                              >
                                <SelectTrigger className="w-[180px]">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Pending">Pending</SelectItem>
                                  <SelectItem value="In Progress">In Progress</SelectItem>
                                  <SelectItem value="Resolved">Resolved</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        </CardContent>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            <Dialog open={studentDialogOpen} onOpenChange={setStudentDialogOpen}>
              <DialogContent className="sm:max-w-[425px] animate-in fade-in zoom-in duration-300">
                <DialogHeader>
                  <DialogTitle>Student Details</DialogTitle>
                  <DialogDescription>
                    View the profile information for the selected student.
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 mt-4">
                  {studentDetailsLoading ? (
                    <p>Loading student details...</p>
                  ) : selectedStudentProfile ? (
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm text-muted-foreground">Name</p>
                        <p className="font-medium">{selectedStudentProfile.name}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Email</p>
                        <p className="font-medium">{selectedStudentProfile.email}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Department</p>
                        <p className="font-medium">{getDepartmentName(selectedStudentProfile.department_id)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Year</p>
                        <p className="font-medium">{selectedStudentProfile.year || "N/A"}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Role</p>
                        <p className="font-medium capitalize">{selectedStudentProfile.role}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-sm text-muted-foreground">No student profile found for this complaint.</p>
                      <p className="text-sm text-muted-foreground">Student details are unavailable.</p>
                    </div>
                  )}
                </div>

                <DialogFooter>
                  <Button variant="outline" onClick={() => setStudentDialogOpen(false)}>
                    Close
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
  </>
)}

{activePage === "users" && (userRole === "admin" || userRole === "teacher") && (
  <div>Users Page
<UsersPage/>

  </div>
)}

{activePage === "reports" && (
  <div>
    <div className="p-6">
      <Card>
        <CardHeader className="flex flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-4">
            <CardTitle>Reports Table</CardTitle>
            <Button onClick={exportReportData} variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Export CSV
            </Button>
          </div>

          <Input
            placeholder="Search..."
            className="w-[200px]"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </CardHeader>

        <CardContent>
          {/* TABLE */}
          <div className="overflow-x-auto">
            <table className="w-full border text-sm">
              <thead className="bg-gradient-to-r from-slate-50 to-blue-50 border-b-2 border-blue-100">
                <tr>
                  <th className="p-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Complaint</th>
                  <th className="p-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Report</th>
                  <th className="p-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Department</th>
                  <th className="p-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Status</th>
                  <th className="p-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Year</th>
                  <th className="p-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Date</th>
                </tr>
              </thead>

              <tbody>
                {currentData.map((c, i) => (
                  <tr
                    key={c.id}
                    className="border-t hover:bg-blue-50/50 transition-colors duration-150 animate-fade-in"
                    style={{ animationDelay: `${i * 40}ms` }}
                  >
                    <td className="p-3 font-medium text-sm">{c.title}</td>
                    <td className="p-3 text-sm text-muted-foreground max-w-xs truncate">{c.description || "-"}</td>
                    <td className="p-3">
                      <span className="bg-blue-50 text-blue-700 text-xs px-2 py-0.5 rounded-full border border-blue-100 font-medium">
                        {c.department?.name || "N/A"}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className={`text-white px-2.5 py-1 rounded-full text-xs font-semibold shadow-sm ${getStatusColor(c.status)}`}>
                        {c.status}
                      </span>
                    </td>
                    <td className="p-3 text-sm">{c.year || "N/A"}</td>
                    <td className="p-3 text-sm text-muted-foreground">{new Date(c.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* PAGINATION */}
          <div className="flex justify-between items-center mt-4">
            <p>
  {filtered.length === 0
    ? "No entries found"
    : `Showing ${indexOfFirst + 1} to ${Math.min(
        indexOfLast,
        filtered.length
      )} of ${filtered.length} entries`}
</p>

            <div className="flex gap-2">
              <button
                className="px-3 py-1 border rounded"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((prev) => prev - 1)}
              >
                Previous
              </button>

              <span className="px-3 py-1 bg-blue-500 text-white rounded">
                {currentPage}
              </span>

              <button
                className="px-3 py-1 border rounded"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((prev) => prev + 1)}
              >
                Next
              </button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  </div>
)}

            {/* Main Stats Cards */}
           

           

           
          </div>
        </div>

      </div>
    </div>

  );

}