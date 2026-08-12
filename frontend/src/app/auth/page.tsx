"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createUserWithEmailAndPassword, sendEmailVerification, signInWithEmailAndPassword,
  signInWithPopup, updateProfile, type AuthError,
} from "firebase/auth";
import { ArrowRight, CircleCheck, Globe, Loader2, Lock, Mail, TriangleAlert } from "lucide-react";
import { FaFacebook } from "react-icons/fa6";
import { auth, facebookProvider, googleProvider } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";

type Tab = "login" | "signup";

function friendlyAuthError(error: unknown): string {
  const code = (error as AuthError)?.code ?? "";
  switch (code) {
    case "auth/email-already-in-use": return "An account with this email already exists. Try logging in instead.";
    case "auth/invalid-email": return "That email address doesn't look right.";
    case "auth/weak-password": return "Password should be at least 6 characters.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found": return "Incorrect email or password.";
    case "auth/too-many-requests": return "Too many attempts. Please wait a moment and try again.";
    case "auth/popup-closed-by-user": return "Sign-in popup was closed before completing.";
    default: return "Something went wrong. Please try again.";
  }
}

export default function AuthenticationPage() {
  const [tab, setTab] = useState<Tab>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verificationSent, setVerificationSent] = useState(false);

  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user && user.emailVerified === true) router.replace("/");
  }, [loading, user, router]);

  const resetFeedback = () => {
    setError(null);
    setVerificationSent(false);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    resetFeedback();
    setSubmitting(true);
    try {
      if (tab === "signup") {
        const credential = await createUserWithEmailAndPassword(auth, email, password);
        if (name.trim()) await updateProfile(credential.user, { displayName: name.trim() });
        await sendEmailVerification(credential.user);
        setVerificationSent(true);
      } else {
        const credential = await signInWithEmailAndPassword(auth, email, password);
        if (credential.user.emailVerified) router.push("/");
        else setError("Please verify your email before continuing. Check your inbox for the verification link.");
      }
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    resetFeedback();
    setSubmitting(true);
    try {
      await signInWithPopup(auth, googleProvider);
      router.push("/");
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleFacebookSignIn = async () => {
    resetFeedback();
    setSubmitting(true);
    try {
      await signInWithPopup(auth, facebookProvider);
      router.push("/");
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
        <div className="text-center mb-12">
          <h1 className="text-4xl font-heading font-black tracking-tighter text-primary mb-2">THE HUNDRED</h1>
          <p className="text-muted-foreground">Unlock the world of cinematic wonders.</p>
        </div>

        <div className="bg-card border border-border p-8 rounded-3xl shadow-2xl">
          <div className="flex items-center gap-1 p-1 bg-muted border border-border rounded-xl mb-8">
            <button type="button" onClick={() => { setTab("login"); resetFeedback(); }} className={`flex-1 py-2 rounded-lg font-bold text-sm transition-colors ${tab === "login" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>Login</button>
            <button type="button" onClick={() => { setTab("signup"); resetFeedback(); }} className={`flex-1 py-2 rounded-lg font-bold text-sm transition-colors ${tab === "signup" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>Sign Up</button>
          </div>

          {verificationSent ? (
            <div className="flex flex-col items-center text-center gap-4 py-6">
              <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                <CircleCheck className="w-7 h-7 text-primary" />
              </div>
              <div>
                <h3 className="font-bold mb-1">Verify your email</h3>
                <p className="text-sm text-muted-foreground">
                  We&apos;ve sent a verification link to <span className="font-bold text-foreground">{email}</span>. Please check your inbox and verify before logging in.
                </p>
              </div>
              <button type="button" onClick={() => { setTab("login"); setVerificationSent(false); }} className="text-primary text-sm font-bold hover:underline">Back to Login</button>
            </div>
          ) : (
            <>
              <form onSubmit={handleSubmit} className="space-y-6">
                {tab === "signup" && (
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest px-1">Full Name</label>
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Doe" className="w-full bg-secondary border border-border rounded-xl py-3 pl-4 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all" />
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest px-1">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" className="w-full bg-secondary border border-border rounded-xl py-3 pl-12 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all" />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between px-1">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Password</label>
                    {tab === "login" && <Link href="#" className="text-[10px] font-bold text-primary hover:underline">Forgot?</Link>}
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="w-full bg-secondary border border-border rounded-xl py-3 pl-12 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all" />
                  </div>
                </div>

                {error && (
                  <div className="flex items-start gap-2 bg-destructive/10 border border-destructive/30 text-destructive rounded-xl px-4 py-3 text-xs font-medium">
                    <TriangleAlert className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <button type="submit" disabled={submitting} className="w-full bg-primary hover:bg-primary/90 disabled:opacity-60 disabled:cursor-not-allowed text-primary-foreground py-4 rounded-xl font-bold transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2 group">
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : (
                    <>{tab === "login" ? "Sign In" : "Create Account"}<ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" /></>
                  )}
                </button>
              </form>

              <div className="relative my-8">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border" /></div>
                <div className="relative flex justify-center text-xs uppercase"><span className="bg-card px-4 text-muted-foreground font-bold tracking-widest">Or continue with</span></div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button type="button" onClick={handleGoogleSignIn} disabled={submitting} className="flex items-center justify-center gap-2 py-3 border border-border rounded-xl hover:bg-muted transition-all font-medium text-sm disabled:opacity-60">
                  <Globe className="w-4 h-4" /> Google
                </button>
                <button type="button" onClick={handleFacebookSignIn} disabled={submitting} className="flex items-center justify-center gap-2 py-3 border border-border rounded-xl hover:bg-muted transition-all font-medium text-sm disabled:opacity-60">
                  <FaFacebook className="w-4 h-4" /> Facebook
                </button>
              </div>
            </>
          )}
        </div>

        <p className="text-center mt-8 text-sm text-muted-foreground">
          By continuing, you agree to our{" "}
          <Link href="#" className="text-foreground font-bold hover:text-primary underline-offset-4 underline">Terms</Link>{" "}
          and{" "}
          <Link href="#" className="text-foreground font-bold hover:text-primary underline-offset-4 underline">Privacy Policy</Link>.
        </p>
        <p className="text-center mt-4 text-xs text-muted-foreground">
          Administrator?{" "}
          <Link href="/admin/login" className="text-primary font-bold hover:underline">Go to Admin Login</Link>
        </p>
      </div>
    </div>
  );
}
