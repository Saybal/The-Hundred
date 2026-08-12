import Link from "next/link";
import { Bell, Search } from "lucide-react";
import SearchBar from "@/components/SearchBar";
import AuthNav from "@/components/AuthNav";

interface NavLink { label: string; href: string; active?: boolean }
interface HeaderProps {
  nav?: NavLink[];
  showSearchBar?: boolean;
  showSearchIcon?: boolean;
  showBell?: boolean;
}

export const defaultNav: NavLink[] = [
  { label: "Movies", href: "/", active: true },
  { label: "TV Shows", href: "#" },
  { label: "People", href: "#" },
  { label: "More", href: "#" },
];

export const watchLaterNav: NavLink[] = [
  { label: "Home", href: "/" },
  { label: "Watch Later", href: "/watch-later", active: true },
];

export default function Header({ nav, showSearchBar = false, showSearchIcon = false, showBell = false }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full bg-background/80 backdrop-blur-md border-b border-border px-6 py-4 flex items-center justify-between gap-4">
      <div className="flex items-center gap-8">
        <Link href="/" className="text-2xl font-heading font-bold tracking-tighter text-primary shrink-0">
          THE HUNDRED
        </Link>
        {nav && nav.length > 0 && (
          <nav className="hidden md:flex items-center gap-6">
            {nav.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className={`text-sm font-medium transition-colors hover:text-primary ${link.active ? "text-primary" : "text-muted-foreground"}`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        )}
      </div>

      {showSearchBar && <SearchBar />}

      <div className="flex items-center gap-4 shrink-0">
        {showSearchIcon && (
          <button type="button" className="p-2 text-muted-foreground hover:text-primary transition-colors" aria-label="Search">
            <Search className="w-5 h-5" />
          </button>
        )}
        {showBell && (
          <button type="button" className="p-2 text-muted-foreground hover:text-primary transition-colors" aria-label="Notifications">
            <Bell className="w-5 h-5" />
          </button>
        )}
        <AuthNav />
      </div>
    </header>
  );
}
