import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, ShieldCheck, Users, ArrowRight, Sparkles, Bell } from "lucide-react";

const features = [
  {
    icon: FileText,
    title: "File Complaints",
    description: "Submit your concerns with detailed descriptions and track their progress in real time.",
    color: "from-blue-500 to-blue-600",
    glow: "hover:shadow-blue-200/60",
    delay: "delay-100",
  },
  {
    icon: Users,
    title: "Department-wise Tracking",
    description: "Organize complaints by departments for efficient and targeted resolution.",
    color: "from-violet-500 to-purple-600",
    glow: "hover:shadow-violet-200/60",
    delay: "delay-200",
  },
  {
    icon: Bell,
    title: "Real-time Status",
    description: "Get instant updates on complaint status: Pending, In Progress, or Resolved.",
    color: "from-emerald-500 to-teal-600",
    glow: "hover:shadow-emerald-200/60",
    delay: "delay-300",
  },
];

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen relative overflow-hidden bg-slate-50">

      <div className="container mx-auto px-4 py-16 relative z-10">

        {/* Hero */}
        <div className="text-center mb-20 animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6 border border-primary/20 animate-bounce-in">
            <Sparkles className="h-3.5 w-3.5 animate-spin-slow" />
            Student Complaint Management System
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold mb-6 leading-tight tracking-tight gradient-text">
            Voice Your Concerns,<br />
            <span className="text-foreground">Get Heard.</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            A streamlined platform for students to voice concerns and administrators to manage them efficiently — from submission to resolution.
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-20">
          {features.map((f, i) => (
            <div
              key={f.title}
              className={`group animate-fade-in ${f.delay}`}
            >
              <Card className={`
                h-full text-center border-0 shadow-md card-hover
                hover:shadow-xl ${f.glow} transition-all duration-300
                bg-white/80 backdrop-blur-sm
              `}>
                <CardHeader className="pb-2">
                  <div className={`
                    w-14 h-14 mx-auto mb-4 rounded-2xl flex items-center justify-center
                    bg-gradient-to-br ${f.color} shadow-lg
                    group-hover:scale-110 group-hover:rotate-3
                    transition-transform duration-300 ease-out
                  `}>
                    <f.icon className="h-7 w-7 text-white" />
                  </div>
                  <CardTitle className="text-lg group-hover:text-primary transition-colors duration-200">
                    {f.title}
                  </CardTitle>
                  <CardDescription className="text-sm leading-relaxed">{f.description}</CardDescription>
                </CardHeader>
              </Card>
            </div>
          ))}
        </div>

        {/* CTA Card */}
        <div className="max-w-3xl mx-auto animate-fade-in delay-400">
          <Card className="shadow-2xl border-0 overflow-hidden bg-white/90 backdrop-blur-md">
            {/* Top gradient bar */}
            <div className="h-1.5 bg-gradient-to-r from-primary via-accent to-primary bg-[length:200%_100%] animate-shimmer" />

            <CardHeader className="text-center pt-8 pb-4">
              <CardTitle className="text-2xl font-bold">Get Started</CardTitle>
              <CardDescription className="text-base">Choose your portal to continue</CardDescription>
            </CardHeader>

            <CardContent className="grid md:grid-cols-2 gap-5 p-8 pt-2">
              {/* Student Portal */}
              <div className="group relative overflow-hidden rounded-2xl border-2 border-primary/20 bg-gradient-to-br from-blue-50 to-white p-6 text-center
                            hover:border-primary hover:shadow-lg hover:shadow-blue-200/50
                            transition-all duration-300 cursor-pointer card-hover"
                onClick={() => navigate("/auth")}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="relative z-10">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg
                                  group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300">
                    <Users className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-xl font-bold mb-1 group-hover:text-primary transition-colors">Student Portal</h3>
                  <p className="text-sm text-muted-foreground mb-5">File complaints and track their status</p>
                  <Button
                    onClick={(e) => { e.stopPropagation(); navigate("/auth"); }}
                    className="w-full group/btn bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 border-0 shadow-md hover:shadow-blue-300/50 hover:shadow-lg transition-all duration-200"
                    size="lg"
                  >
                    Student Login / Register
                    <ArrowRight className="ml-2 h-4 w-4 group-hover/btn:translate-x-1 transition-transform duration-200" />
                  </Button>
                </div>
              </div>

              {/* Admin Portal */}
              <div className="group relative overflow-hidden rounded-2xl border-2 border-accent/20 bg-gradient-to-br from-violet-50 to-white p-6 text-center
                            hover:border-accent hover:shadow-lg hover:shadow-violet-200/50
                            transition-all duration-300 cursor-pointer card-hover"
                onClick={() => navigate("/admin-login")}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="relative z-10">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg
                                  group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                    <ShieldCheck className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-xl font-bold mb-1 group-hover:text-accent transition-colors">Admin Portal</h3>
                  <p className="text-sm text-muted-foreground mb-5">Manage and resolve student complaints</p>
                  <Button
                    onClick={(e) => { e.stopPropagation(); navigate("/admin-login"); }}
                    variant="outline"
                    className="w-full group/btn border-2 border-accent/40 text-accent hover:bg-accent hover:text-white hover:border-accent transition-all duration-200 hover:shadow-violet-300/50 hover:shadow-lg"
                    size="lg"
                  >
                    Admin Login
                    <ArrowRight className="ml-2 h-4 w-4 group-hover/btn:translate-x-1 transition-transform duration-200" />
                  </Button>
                </div>
              </div>
            </CardContent>


          </Card>
        </div>
      </div>
    </div>
  );
};

export default Index;
