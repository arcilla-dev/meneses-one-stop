"use client";

import { useState, useEffect } from "react";
import TopHeader from "@/components/TopHeader";
import Sidebar from "@/components/Sidebar";
import { UserProfileProvider, useUserProfile } from "@/contexts/UserProfileContext";

function DashboardShell({ children }: { children: React.ReactNode }) {
  // Default false so SSR and initial mobile render never open the full-screen overlay
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { role, office, studentProfile } = useUserProfile();

  // Open automatically on desktop (lg: 1024px+), close automatically when shrinking to mobile
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    setSidebarOpen(mq.matches);

    const handleChange = (e: MediaQueryListEvent) => {
      setSidebarOpen(e.matches);
    };

    mq.addEventListener("change", handleChange);
    return () => mq.removeEventListener("change", handleChange);
  }, []);

  const isAdmin = role === "admin" || role === "superadmin";

  // Built from the context, so no extra request
  const adminProfile =
    isAdmin && studentProfile
      ? {
          full_name: studentProfile.full_name,
          avatar_url: studentProfile.avatar_url,
          role,
          office,
        }
      : null;

  return (
    <div className="h-[100dvh] lg:h-screen w-full flex flex-col font-sans overflow-hidden bg-[#fcdced]">
      <TopHeader
        variant={isAdmin ? "admin" : "student"}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
        studentProfile={studentProfile}
        adminProfile={adminProfile}
      />

      <div className="flex flex-1 min-h-0 overflow-hidden">
        <Sidebar
          open={sidebarOpen}
          role={role}
          office={office}
          onClose={() => setSidebarOpen(false)}
        />

        <main className="flex-1 min-w-0 min-h-0 overflow-hidden flex flex-col relative z-0">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <UserProfileProvider>
      <DashboardShell>{children}</DashboardShell>
    </UserProfileProvider>
  );
}