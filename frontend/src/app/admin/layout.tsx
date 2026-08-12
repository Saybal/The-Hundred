"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import AdminSidebar from "@/components/admin/AdminSidebar";

/**
 * Frontend route guard for everything under /admin. This is a UX nicety
 * only — it stops a logged-out or non-admin user from seeing admin screens
 * flash by, including in a fresh Incognito tab where `useAuth()` starts
 * with no user at all. It is NOT the real security boundary: every admin
 * API call is independently re-verified server-side by requireAdminUser
 * (Firebase ID token -> DB lookup -> role === 'admin'), so even if someone
 * bypassed this guard entirely (disabled JS, hit the API directly, forged
 * a client state), the backend would still reject them. See backend
 * src/middleware/requireAdminUser.js.
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAdmin, loading } = useAuth();

  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    if (loading || isLoginPage) return;
    if (!user || !isAdmin) {
      router.replace("/admin/login");
    }
  }, [loading, isLoginPage, user, isAdmin, router]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (loading || !user || !isAdmin) {
    return (
      <div className="min-h-screen w-full bg-background flex items-center justify-center text-muted-foreground gap-2">
        <Loader2 className="w-5 h-5 animate-spin" />
        {loading ? "Checking access…" : "Redirecting to admin login…"}
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-background flex flex-row relative font-sans text-foreground">
      <AdminSidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-8">{children}</div>
      </main>
    </div>
  );
}
