"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Film, Grid3x3, LayoutDashboard, LogOut, Star, User } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const links = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Movies", href: "/admin/movies", icon: Film },
  { label: "Cast & Crew", href: "/admin/cast", icon: User },
  { label: "Categories", href: "/admin/categories", icon: Grid3x3 },
  { label: "Ratings & Reviews", href: "/admin/ratings", icon: Star },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { logout, backendUser } = useAuth();

  const handleLogout = async () => {
    await logout();
    router.push("/admin/login");
  };

  return (
    <aside className="w-64 border-r border-border bg-card flex flex-col shrink-0">
      <div className="p-6 border-b border-border">
        <h2 className="text-xl font-heading font-black tracking-tighter text-primary">ADMIN PANEL</h2>
        {backendUser && <p className="text-xs text-muted-foreground mt-1 truncate">{backendUser.email}</p>}
      </div>
      <nav className="flex-1 p-4 space-y-2">
        {links.map((link) => {
          const Icon = link.icon;
          const active = pathname === link.href || (link.href !== "/admin" && pathname?.startsWith(link.href));
          return (
            <Link
              key={link.label}
              href={link.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${active ? "bg-primary/10 text-primary" : "hover:bg-muted text-muted-foreground hover:text-foreground"}`}
            >
              <Icon className="w-5 h-5" />
              {link.label}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-border">
        <button type="button" onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-destructive/10 text-destructive cursor-pointer transition-all">
          <LogOut className="w-5 h-5" />
          Logout
        </button>
      </div>
    </aside>
  );
}
