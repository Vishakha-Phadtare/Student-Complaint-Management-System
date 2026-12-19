import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getDepartments } from "@/lib/firebaseService";
import { createUser, validateUser } from "@/lib/firebaseAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, GraduationCap, Loader2, LogIn, UserPlus, Eye, EyeOff } from "lucide-react";

export default function Auth() {
  const [isLoading, setIsLoading] = useState(false);
  const [departments, setDepartments] = useState<any[]>([]);
  const [departmentsLoading, setDepartmentsLoading] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [activeTab, setActiveTab] = useState("login");
  
  // Form states
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  
  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupDepartment, setSignupDepartment] = useState("");
  const [signupYear, setSignupYear] = useState("");
  
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        setDepartmentsLoading(true);
        const depts = await getDepartments();
        if (depts && depts.length > 0) {
          setDepartments(depts);
        } else {
          setDepartments(defaultDepts);
        }
      } catch (error) {
        setDepartments(defaultDepts);
      } finally {
        setDepartmentsLoading(false);
      }
    };
    fetchDepartments();
  }, []);

  const defaultDepts = [
    { id: 'dept1', name: 'AI & DS' },
    { id: 'dept2', name: 'Electrical' },
    { id: 'dept3', name: 'Mechatronics' },
    { id: 'dept4', name: 'Civil & Infrastructure' },
    { id: 'dept5', name: 'Food Technology' }
  ];

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    const email = loginEmail.trim();
    const password = loginPassword;

    try {
      const user = await validateUser(email, password);
      if (user) {
        localStorage.setItem("userRole", "student");
        localStorage.setItem("userEmail", email);
        localStorage.setItem("userId", user.id);
        localStorage.setItem("userName", user.name);
        localStorage.setItem("userYear", user.year?.toString() || "1");
        window.dispatchEvent(new Event("auth-change"));
        toast({ title: "Login successful", description: `Welcome back, ${user.name}! 🎉` });
        navigate("/student", { replace: true });
      } else {
        toast({
          title: "Login failed",
          description: "Invalid email or password. Please check your credentials.",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error(error);
      const msg = error?.message ?? String(error);
      let description = "An error occurred during login. Please try again.";
      if (msg.toLowerCase().includes("network") || msg.toLowerCase().includes("fetch")) {
        description = "Network error. Please check your internet connection.";
      } else if (msg.toLowerCase().includes("permission") || msg.toLowerCase().includes("denied")) {
        description = "Database permission error. Contact your administrator.";
      } else if (msg) {
        description = msg;
      }
      toast({
        title: "Login Error",
        description,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    const name = signupName.trim();
    const email = signupEmail.trim();
    const password = signupPassword;
    const year = signupYear;
    const departmentId = signupDepartment;

    if (!name || !email || !password || !year || !departmentId || password.length < 6) {
      toast({
        title: "Signup failed",
        description: "Please fill all fields correctly (password must be at least 6 characters).",
        variant: "destructive",
      });
      setIsLoading(false);
      return;
    }

    try {
      await createUser({ 
        name, 
        email, 
        password, 
        year, 
        department_id: departmentId 
      });
      toast({ title: "Account created successfully! 🎉", description: "You can now login with your credentials." });
      setActiveTab("login");
      setSignupName("");
      setSignupEmail("");
      setSignupPassword("");
      setSignupDepartment("");
      setSignupYear("");
    } catch (error: any) {
      toast({
        title: "Signup failed",
        description: error.message || "An error occurred during signup. Please try again.",
        variant: "destructive",
      });
    }
    setIsLoading(false);
  };

  const inputClasses = "h-12 bg-slate-100/80 border-transparent focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 rounded-xl transition-all";

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 bg-[#f8fafc]">

      {/* Back button */}
      <div className="absolute top-6 left-6 z-20">
        <Button
          variant="ghost"
          onClick={() => navigate("/")}
          className="gap-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-all duration-200 group rounded-xl"
        >
          <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform duration-200" />
          Back to Home
        </Button>
      </div>

      <div className="w-full max-w-[420px] bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden">
        {/* Top gradient strip */}
        <div className="h-2 w-full bg-gradient-to-r from-blue-500 to-purple-500"></div>
        
        <div className="px-8 pb-8">
          <div className="w-16 h-16 mx-auto mt-8 mb-4 rounded-[18px] bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <GraduationCap className="text-white h-8 w-8" />
          </div>
          
          <h2 className="text-[22px] font-bold text-center text-slate-900 mb-1">Student Portal</h2>
          <p className="text-sm text-center text-slate-500 mb-8">Sign in or create a new account</p>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-slate-100/80 p-1 rounded-[14px] mb-8">
              <TabsTrigger value="login" className="rounded-[10px] py-2 data-[state=active]:bg-white data-[state=active]:shadow-sm transition-all text-[13px] font-medium gap-2">
                <LogIn className="w-3.5 h-3.5" /> Login
              </TabsTrigger>
              <TabsTrigger value="signup" className="rounded-[10px] py-2 data-[state=active]:bg-white data-[state=active]:shadow-sm transition-all text-[13px] font-medium gap-2">
                <UserPlus className="w-3.5 h-3.5" /> Sign Up
              </TabsTrigger>
            </TabsList>

            {/* ── LOGIN ── */}
            <TabsContent value="login" className="animate-in fade-in zoom-in-95 duration-200">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="login-email" className="text-[13px] font-medium text-slate-700">Email</Label>
                  <Input
                    id="login-email"
                    name="email"
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="student@example.com"
                    required
                    className={inputClasses}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="login-password" className="text-[13px] font-medium text-slate-700">Password</Label>
                  <div className="relative">
                    <Input
                      id="login-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                      className={`${inputClasses} pr-10`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="pt-2">
                  <Button
                    type="submit"
                    className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-sm hover:shadow-md transition-all font-medium text-[15px]"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Signing in...</>
                    ) : (
                      <><LogIn className="mr-2 h-4 w-4" /> Sign In</>
                    )}
                  </Button>
                </div>
              </form>
            </TabsContent>

            {/* ── SIGNUP ── */}
            <TabsContent value="signup" className="animate-in fade-in zoom-in-95 duration-200">
              <form onSubmit={handleSignup} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="signup-name" className="text-[13px] font-medium text-slate-700">Full Name</Label>
                  <Input
                    id="signup-name"
                    name="name"
                    type="text"
                    value={signupName}
                    onChange={(e) => setSignupName(e.target.value)}
                    placeholder="John Doe"
                    required
                    className={inputClasses}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="signup-email" className="text-[13px] font-medium text-slate-700">Email</Label>
                  <Input
                    id="signup-email"
                    name="email"
                    type="email"
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    placeholder="student@example.com"
                    required
                    className={inputClasses}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="signup-password" className="text-[13px] font-medium text-slate-700">Password</Label>
                  <div className="relative">
                    <Input
                      id="signup-password"
                      name="password"
                      type={showSignupPassword ? "text" : "password"}
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      placeholder="••••••••"
                      minLength={6}
                      required
                      className={`${inputClasses} pr-10`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowSignupPassword(!showSignupPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                    >
                      {showSignupPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="department" className="text-[13px] font-medium text-slate-700">Department</Label>
                  <Select name="department" value={signupDepartment} onValueChange={setSignupDepartment} required>
                    <SelectTrigger className={inputClasses}>
                      <SelectValue placeholder="Select department" />
                    </SelectTrigger>
                    <SelectContent>
                      {departmentsLoading ? (
                        <SelectItem value="loading" disabled>Loading...</SelectItem>
                      ) : departments.length === 0 ? (
                        <SelectItem value="none" disabled>No departments</SelectItem>
                      ) : (
                        departments.filter(d => d && d.id).map((dept, i) => (
                          <SelectItem key={`dept-${dept.id}-${i}`} value={dept.id}>{dept.name}</SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="year" className="text-[13px] font-medium text-slate-700">Year</Label>
                  <Select name="year" value={signupYear} onValueChange={setSignupYear} required>
                    <SelectTrigger className={inputClasses}>
                      <SelectValue placeholder="Select year" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">First Year</SelectItem>
                      <SelectItem value="2">Second Year</SelectItem>
                      <SelectItem value="3">Third Year</SelectItem>
                      <SelectItem value="4">Final Year</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="pt-2">
                  <Button
                    type="submit"
                    className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-sm hover:shadow-md transition-all font-medium text-[15px]"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Creating account...</>
                    ) : (
                      <><UserPlus className="mr-2 h-4 w-4" /> Create Account</>
                    )}
                  </Button>
                </div>
              </form>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

