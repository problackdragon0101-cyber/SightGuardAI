"use client";

import { ChevronRight, UserPlus, ShieldAlert } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  
  const [step, setStep] = useState<"credentials" | "otp">("credentials");
  const [otpInput, setOtpInput] = useState("");
  const [serverOtp, setServerOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [pendingUser, setPendingUser] = useState<any>(null);

  const requestOtp = async (emailToVerify: string) => {
    setLoading(true);
    try {
      const res = await fetch("/api/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailToVerify })
      });
      const data = await res.json();
      
      if (res.ok) {
        setServerOtp(data.otp);
        setStep("otp");
        if (data.devWarning) {
          alert(`[DEV PROTOTYPE WARNING]\nGoogle blocked the email sending.\n\nYour code is: ${data.otp}`);
        } else {
          console.log(`[DEV MODE]: The OTP is ${data.otp}`); 
        }
      } else {
        setError(data.error || "Failed to send OTP.");
      }
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const finalizeLogin = (role: string, email: string, data?: any) => {
    localStorage.setItem(`sightguard_device_verified_${email}`, "true");

    if (role === "dragon") {
      const users = JSON.parse(localStorage.getItem("sightguard_users") || "[]");
      let user = users.find((u: any) => u.email === "dragonplayzz74@gmail.com");
      if (!user) {
        user = {
          id: `usr_dragon_${Math.floor(Math.random() * 1000)}`,
          email: "dragonplayzz74@gmail.com",
          plan: "pro",
          lists: 0,
          lastActive: new Date().toLocaleDateString()
        };
        users.push(user);
      } else {
        user.plan = "pro"; 
        user.lastActive = new Date().toLocaleDateString();
      }
      localStorage.setItem("sightguard_users", JSON.stringify(users));
      localStorage.setItem("sightguard_current_user", "dragonplayzz74@gmail.com");
      localStorage.setItem("sightguard_plan", "pro");
      localStorage.setItem("sightguard_auth", "true");
      router.push("/dashboard");

    } else if (role === "krishna") {
      const users = JSON.parse(localStorage.getItem("sightguard_users") || "[]");
      let user = users.find((u: any) => u.email === "Iamkrishna02222@gmail.com");
      if (!user) {
        user = {
          id: `usr_krishna_${Math.floor(Math.random() * 1000)}`,
          email: "Iamkrishna02222@gmail.com",
          name: "krishna",
          phone: "8750699100",
          trustedContactName: "krishna",
          trustedContactPhone: "9958289100",
          notes: "own no recovery",
          plan: "pro",
          lists: 0,
          lastActive: new Date().toLocaleDateString()
        };
        users.push(user);
      } else {
        user.plan = "pro";
        user.lastActive = new Date().toLocaleDateString();
      }
      localStorage.setItem("sightguard_users", JSON.stringify(users));
      localStorage.setItem("sightguard_current_user", "Iamkrishna02222@gmail.com");
      localStorage.setItem("sightguard_plan", "pro");
      localStorage.setItem("sightguard_auth", "true");
      router.push("/dashboard");

    } else if (role === "user") {
      const users = JSON.parse(localStorage.getItem("sightguard_users") || "[]");
      const user = users.find((u: any) => u.email === data.email);
      if (user) {
        user.lastActive = new Date().toLocaleDateString();
        localStorage.setItem("sightguard_users", JSON.stringify(users));
        localStorage.setItem("sightguard_plan", user.plan || "free");
      }
      localStorage.setItem("sightguard_current_user", data.email);
      localStorage.setItem("sightguard_auth", "true");
      router.push("/dashboard");
    }
  };

  const handleCredentialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const cleanId = id.trim();
    const cleanPassword = password.trim();

    if (cleanId === "Iamkrishna" && cleanPassword === "Krishna_8750699100") {
      localStorage.setItem("admin_auth", "true");
      router.push("/admin/dashboard");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanId) && cleanId !== "dragonplayzz74@gmailcom" && cleanId !== "Iamkrishna02222@gmailcom") {
      setError("Please enter a valid email address.");
      return;
    }

    if ((cleanId === "dragonplayzz74@gmail.com" || cleanId === "dragonplayzz74@gmailcom") && cleanPassword === "EmperorPenguin") {
      const canonical = "dragonplayzz74@gmail.com";
      if (localStorage.getItem(`sightguard_device_verified_${canonical}`) === "true") {
        finalizeLogin("dragon", canonical);
        return;
      }
      setPendingUser({ role: "dragon", email: canonical });
      await requestOtp(canonical);
      return;
    } 
    
    if ((cleanId === "Iamkrishna02222@gmail.com" || cleanId === "Iamkrishna02222@gmailcom") && cleanPassword === "Iamkrishna") {
      const canonical = "Iamkrishna02222@gmail.com";
      if (localStorage.getItem(`sightguard_device_verified_${canonical}`) === "true") {
        finalizeLogin("krishna", canonical);
        return;
      }
      setPendingUser({ role: "krishna", email: canonical });
      await requestOtp(canonical);
      return;
    }

    // Generic user login
    const users = JSON.parse(localStorage.getItem("sightguard_users") || "[]");
    const user = users.find((u: any) => u.email === cleanId);
    
    if (!user) {
      setError("Account not found. Please sign up.");
      return;
    }

    let failedAttempts = parseInt(localStorage.getItem(`failedAttempts_${cleanId}`) || "0");

    // Check password if it exists on the user object
    if (user.password && user.password !== cleanPassword) {
      failedAttempts++;
      localStorage.setItem(`failedAttempts_${cleanId}`, failedAttempts.toString());
      setError(`Incorrect password. Attempts remaining: ${Math.max(0, 3 - failedAttempts)}`);
      return;
    }

    // Reset attempts if successful, but force OTP if previously >= 3
    if (failedAttempts >= 3) {
      localStorage.removeItem(`sightguard_device_verified_${cleanId}`);
    }
    localStorage.setItem(`failedAttempts_${cleanId}`, "0");

    if (localStorage.getItem(`sightguard_device_verified_${cleanId}`) === "true") {
      finalizeLogin("user", cleanId, user);
      return;
    }

    setPendingUser({ role: "user", email: cleanId, data: user });
    await requestOtp(cleanId);
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (otpInput !== serverOtp) {
      setError("Invalid verification code. Please try again.");
      return;
    }

    finalizeLogin(pendingUser.role, pendingUser.email, pendingUser.data);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center py-10 px-4 md:py-16">
      
      {/* Top Logo */}
      <div className="mb-8 animate-in fade-in slide-in-from-top-4 duration-700">
        <Link href="/">
          <Image src="/logo.png" alt="Detect Organize Thrive" width={180} height={90} className="object-contain drop-shadow-sm" />
        </Link>
      </div>

      {/* Main Card */}
      <div className="w-full max-w-lg bg-card border border-border rounded-[2rem] shadow-xl overflow-hidden animate-in zoom-in-95 duration-500">
        
        {/* Tabs */}
        <div className="flex border-b border-border">
          <Link href="/signup" className="flex-1 py-4 flex items-center justify-center gap-2 font-medium text-muted-foreground hover:bg-muted/50 transition">
            <UserPlus size={18} /> Sign Up
          </Link>
          <Link href="/login" className="flex-1 py-4 flex items-center justify-center gap-2 font-bold text-primary border-b-2 border-primary bg-primary/5">
            <ShieldAlert size={18} /> User Login
          </Link>
        </div>

        <div className="p-8 md:p-10">
          
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-foreground font-[family-name:var(--font-playfair)] mb-2">
              Welcome Back
            </h1>
            <p className="text-muted-foreground text-sm">
              Sign in to your premium visual inventory network
            </p>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm p-3 rounded-lg text-center mb-6">
              {error}
            </div>
          )}

          {step === "credentials" ? (
            <form onSubmit={handleCredentialSubmit} className="space-y-6">
              
              {/* Primary Info */}
              <div className="space-y-4">
                <input 
                  type="text" 
                  placeholder="Email Address" 
                  value={id}
                  onChange={(e) => setId(e.target.value)}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-border bg-transparent text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition"
                />
                <input 
                  type="password" 
                  placeholder="Password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-border bg-transparent text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition"
                />
              </div>

              <div className="flex justify-end">
                <Link href="#" className="text-sm font-medium text-primary hover:underline">
                  Forgot Password?
                </Link>
              </div>

              <button 
                type="submit"
                disabled={loading}
                className="w-full mt-8 bg-primary hover:bg-[#A8863F] text-white font-bold text-lg py-4 rounded-xl shadow-lg shadow-primary/30 transition-all hover:-translate-y-1 flex items-center justify-center gap-2 disabled:opacity-70 disabled:hover:translate-y-0"
              >
                {loading ? "Sending Code..." : "Continue"} <ChevronRight size={20} />
              </button>
              
            </form>
          ) : (
            <form onSubmit={handleOtpSubmit} className="space-y-6 animate-in fade-in slide-in-from-right-4">
              <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4 text-center mb-6">
                <p className="text-sm text-foreground">
                  We've sent a 6-digit verification code to <br/>
                  <strong className="text-primary">{id === "Iamkrishna02222@gmailcom" || id === "dragonplayzz74@gmailcom" ? id.replace("com", ".com") : id}</strong>
                </p>
              </div>
              
              <div className="space-y-4">
                <input 
                  type="text" 
                  placeholder="Enter 6-digit OTP" 
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value)}
                  required
                  maxLength={6}
                  className="w-full px-4 py-4 text-center tracking-[0.5em] text-2xl rounded-xl border border-border bg-transparent text-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition"
                />
              </div>

              <button 
                type="submit"
                className="w-full mt-8 bg-primary hover:bg-[#A8863F] text-white font-bold text-lg py-4 rounded-xl shadow-lg shadow-primary/30 transition-all hover:-translate-y-1 flex items-center justify-center gap-2"
              >
                Verify & Login <ChevronRight size={20} />
              </button>
              
              <div className="text-center mt-4 flex flex-col gap-3">
                <button 
                  type="button" 
                  onClick={() => requestOtp(id)}
                  disabled={loading}
                  className="text-sm font-bold text-primary hover:underline transition disabled:opacity-50"
                >
                  {loading ? "Sending..." : "Resend Code"}
                </button>
                <button 
                  type="button" 
                  onClick={() => setStep("credentials")}
                  className="text-sm text-muted-foreground hover:text-foreground transition"
                >
                  Back to Email
                </button>
              </div>
            </form>
          )}

        </div>
      </div>
    </div>
  );
}
