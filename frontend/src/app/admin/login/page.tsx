"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword, signOut, type AuthError } from "firebase/auth";
import { ArrowRight, Loader2, Lock, Mail, ShieldAlert, TriangleAlert } from "lucide-react";
import { auth } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";

function friendlyAuthError(error: unknown): string {
  const code = (error as AuthError)?.code ?? "";
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Incorrect email or password.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a moment and try again.";
    default:
      return "Something went wrong. Please try again.";
  }
}

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notAuthorized, setNotAuthorized] = useState(false);

  const { user, isAdmin, loading, refreshBackendUser } = useAuth();
  const router = useRouter();

  // If an admin is already logged in, skip straight to the dashboard.
  useEffect(() => {
    if (!loading && user && isAdmin) router.replace("/admin");
  }, [loading, user, isAdmin, router]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotAuthorized(false);
    setSubmitting(true);

    try {
      const credential = await signInWithEmailAndPassword(auth, email, password);

      if (!credential.user.emailVerified) {
        setError("Please verify your email before continuing.");
        await signOut(auth);
        return;
      }

      // The backend is the sole source of truth for admin status — it
      // verifies this Firebase ID token itself and looks up `role` from
      // the database. We never trust anything the client asserts.
      const synced = await refreshBackendUser();

      if (!synced || synced.role !== "admin") {
        setNotAuthorized(true);
        await signOut(auth);
        return;
      }

      router.push("/admin");
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-background flex flex-col items-center justify-center relative font-sans text-foreground overflow-hidden px-6">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 blur-[150px] rounded-full -z-10" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/10 blur-[150px] rounded-full -z-10" />

      <div className="max-w-md w-full">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-heading font-black tracking-tighter text-primary mb-2">
            THE HUNDRED
          </h1>
          <p className="text-muted-foreground flex items-center justify-center gap-2 text-sm font-bold uppercase tracking-widest">
            <ShieldAlert className="w-4 h-4" /> Admin Access
          </p>
        </div>

        <div className="bg-card border border-border p-8 rounded-3xl shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest px-1">
                Admin Email
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@thehundred.com"
                  className="w-full bg-secondary border border-border rounded-xl py-3 pl-12 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest px-1">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-secondary border border-border rounded-xl py-3 pl-12 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                />
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 bg-destructive/10 border border-destructive/30 text-destructive rounded-xl px-4 py-3 text-xs font-medium">
                <TriangleAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {notAuthorized && (
              <div className="flex items-start gap-2 bg-destructive/10 border border-destructive/30 text-destructive rounded-xl px-4 py-3 text-xs font-medium">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  This account isn&apos;t an administrator. Ask an existing admin to
                  promote it, or run the <code>make:admin</code> script from the backend.
                </span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-primary hover:bg-primary/90 disabled:opacity-60 text-primary-foreground py-4 rounded-xl font-bold transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2 group"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : (
                <>Sign In <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" /></>
              )}
            </button>
          </form>
        </div>

        <p className="text-center mt-8 text-sm text-muted-foreground">
          Not an admin? <Link href="/auth" className="text-primary font-bold hover:underline">Go to regular login</Link>
        </p>
      </div>
    </div>
  );
}
