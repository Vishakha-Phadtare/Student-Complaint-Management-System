import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { validateAdmin } from "@/lib/firebaseAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, ShieldCheck, Loader2, Eye, EyeOff, Lock } from "lucide-react";

export default function AdminLogin() {
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleAdminLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = (formData.get("email") as string)?.trim();
    const password = formData.get("password") as string;

    if (!email || !password) {
      toast({ title: "Validation Error", description: "Email and password are required.", variant: "destructive" });
      setIsLoading(false);
      return;
    }

    try {
      const user = await validateAdmin(email, password);
      if (user) {
        localStorage.setItem("userRole", user.role);
        localStorage.setItem("userEmail", email);
        localStorage.setItem("userName", user.name || "Administrator");
        localStorage.setItem("adminId", user.id);
        window.dispatchEvent(new Event("auth-change"));
        toast({ title: "Login Successful", description: `Welcome, ${user.name || "Administrator"} 👑` });
        navigate("/admin", { replace: true });
      } else {
        toast({
          title: "Login Failed",
          description: "Invalid admin credentials. Please check your email and password.",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      const msg = error?.message ?? String(error);
      let description = "Unable to verify admin credentials. Please try again.";
      if (msg.toLowerCase().includes("network") || msg.toLowerCase().includes("fetch")) {
        description = "Network error. Please check your internet connection.";
      } else if (msg.toLowerCase().includes("permission")) {
        description = "Database permission error. Contact your administrator.";
      }
      toast({ title: "Login Error", description, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const inputClasses = "h-12 bg-slate-100/80 border-transparent focus:bg-white focus:border-red-500 focus:ring-4 focus:ring-red-500/10 rounded-xl transition-all";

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
        <div className="h-2 w-full bg-gradient-to-r from-rose-500 to-red-500"></div>
        
        <div className="px-8 pb-8">
          <div className="w-16 h-16 mx-auto mt-8 mb-4 rounded-[18px] bg-gradient-to-br from-rose-500 to-red-600 flex items-center justify-center shadow-lg shadow-red-500/20">
            <ShieldCheck className="text-white h-8 w-8" />
          </div>
          
          <h2 className="text-[22px] font-bold text-center text-slate-900 mb-1">Admin Portal</h2>
          <p className="text-sm text-center text-slate-500 flex items-center justify-center gap-1.5 mb-8">
            <Lock className="h-3.5 w-3.5" />
            Only authorized administrators
          </p>

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="admin-email" className="text-[13px] font-medium text-slate-700">Email</Label>
              <Input
                id="admin-email"
                name="email"
                type="email"
                placeholder="admin@example.com"
                autoComplete="email"
                required
                className={inputClasses}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="admin-password" className="text-[13px] font-medium text-slate-700">Password</Label>
              <div className="relative">
                <Input
                  id="admin-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  autoComplete="current-password"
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

            <div className="pt-4">
              <Button
                type="submit"
                className="w-full h-12 bg-red-600 hover:bg-red-700 text-white rounded-xl shadow-sm hover:shadow-md transition-all font-medium text-[15px]"
                disabled={isLoading}
              >
                {isLoading ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Verifying...</>
                ) : (
                  <><ShieldCheck className="mr-2 h-4 w-4" /> Login as Admin</>
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
