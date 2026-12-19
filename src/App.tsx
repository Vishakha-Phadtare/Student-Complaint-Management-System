import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { initializeFirebaseData } from "@/lib/initFirebase";

import Index from "./pages/Index";
import Auth from "./pages/Auth";
import AdminLogin from "./pages/AdminLogin";
import StudentDashboard from "./pages/StudentDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

const App = () => {
  // Track auth role as React state so route guards re-render on login/logout
  const [userRole, setUserRole] = useState<string>(
    localStorage.getItem("userRole") || ""
  );

  useEffect(() => {
    // Listen for custom auth-change events dispatched by login/logout pages
    const handleAuthChange = () => {
      const role = localStorage.getItem("userRole") || "";
      console.log("🔄 Auth state changed → role:", role || "(none)");
      setUserRole(role);
    };

    window.addEventListener("auth-change", handleAuthChange);
    return () => window.removeEventListener("auth-change", handleAuthChange);
  }, []);

  useEffect(() => {
    // Initialize Firebase in the background (non-blocking)
    initializeFirebaseData()
      .then(() => console.log("✅ Firebase initialization complete"))
      .catch((err) =>
        console.error("❌ Firebase initialization error (non-fatal):", err)
      );
  }, []);

  const isAdmin = userRole === "admin" || userRole === "teacher";
  const isStudent = userRole === "student";

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />

        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />

            <Route path="/auth" element={<Auth />} />

            <Route path="/admin-login" element={<AdminLogin />} />

            <Route
              path="/student"
              element={isStudent ? <StudentDashboard /> : <Navigate to="/auth" replace />}
            />

            <Route
              path="/admin"
              element={
                isAdmin ? (
                  <AdminDashboard />
                ) : (
                  <Navigate to="/admin-login" replace />
                )
              }
            />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
