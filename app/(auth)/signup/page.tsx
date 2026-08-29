"use client";

import { Shield, ChevronRight, UserPlus, ShieldAlert, Plus, Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { RefreshCw } from "lucide-react";

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState("");
  const [trustedPhone, setTrustedPhone] = useState("");
  const [error, setError] = useState("");
  const [captchaText, setCaptchaText] = useState("");
  const [captchaInput, setCaptchaInput] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const generateCaptcha = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
    let text = "";
    for (let i = 0; i < 6; i++) {
      text += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptchaText(text);

    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Background
        ctx.fillStyle = "#f3f4f6"; // Light gray
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Noise lines
        for (let i = 0; i < 7; i++) {
          ctx.strokeStyle = `rgba(0,0,0,${Math.random() * 0.3})`;
          ctx.beginPath();
          ctx.moveTo(Math.random() * canvas.width, Math.random() * canvas.height);
          ctx.lineTo(Math.random() * canvas.width, Math.random() * canvas.height);
          ctx.stroke();
        }

        // Text
        ctx.font = "bold 22px monospace";
        ctx.fillStyle = "#000";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        
        // Add some jitter to each character
        for (let i = 0; i < text.length; i++) {
          ctx.save();
          const x = 25 + i * 20;
          const y = canvas.height / 2 + (Math.random() - 0.5) * 10;
          ctx.translate(x, y);
          ctx.rotate((Math.random() - 0.5) * 0.5);
          ctx.fillText(text[i], 0, 0);
          ctx.restore();
        }
      }
    }
  };

  useEffect(() => {
    generateCaptcha();
  }, []);

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (captchaInput.toLowerCase() !== captchaText.toLowerCase()) {
      setError("Invalid CAPTCHA code. Please try again.");
      generateCaptcha();
      setCaptchaInput("");
      return;
    }
    
    // Validate phone numbers to prevent fake inputs
    const invalidPatterns = ["123456789", "1234567890", "0123456789", "0987654321", "9876543210"];
    const isAllSame = (str: string) => str.length > 0 && str.split('').every(char => char === str[0]);
    
    // Password validation removed based on user request
    
    const cleanPhone = phone.replace(/\D/g, '');
    const cleanTrustedPhone = trustedPhone.replace(/\D/g, '');

    if (invalidPatterns.some(p => cleanPhone.includes(p)) || isAllSame(cleanPhone) || cleanPhone.length < 7) {
      setError("Please enter a valid real phone number.");
      return;
    }

    if (invalidPatterns.some(p => cleanTrustedPhone.includes(p)) || isAllSame(cleanTrustedPhone) || cleanTrustedPhone.length < 7) {
      setError("Please enter a valid real trusted contact phone number.");
      return;
    }

    const users = JSON.parse(localStorage.getItem("sightguard_users") || "[]");
    
    // Check if user already exists
    if (users.find((u: any) => u.email === email)) {
      setError("An account with this email already exists.");
      return;
    }
    
    users.push({
      id: `usr_${Math.floor(Math.random() * 10000)}`,
      email: email,
      password: password,
      plan: "free",
      lists: 0,
      lastActive: new Date().toLocaleDateString()
    });
    localStorage.setItem("sightguard_users", JSON.stringify(users));
    
    localStorage.setItem("sightguard_current_user", email);
    localStorage.setItem("sightguard_auth", "true");
    router.push("/dashboard");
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
          <Link href="/signup" className="flex-1 py-4 flex items-center justify-center gap-2 font-bold text-primary border-b-2 border-primary bg-primary/5">
            <UserPlus size={18} /> Sign Up
          </Link>
          <Link href="/login" className="flex-1 py-4 flex items-center justify-center gap-2 font-medium text-muted-foreground hover:bg-muted/50 transition">
            <ShieldAlert size={18} /> User Login
          </Link>
        </div>

        <div className="p-8 md:p-10">
          
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-foreground font-[family-name:var(--font-playfair)] mb-2">
              Create Account
            </h1>
            <p className="text-muted-foreground text-sm">
              Set up your premium visual inventory network
            </p>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm p-3 rounded-lg text-center mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleSignup} className="space-y-6">
            
            {/* Primary Info */}
            <div className="space-y-4">
              <input 
                type="text" 
                placeholder="Full Name" 
                required
                className="w-full px-4 py-3 rounded-xl border border-border bg-transparent text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition"
              />
              <input 
                type="email" 
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)} 
                required
                className="w-full px-4 py-3 rounded-xl border border-border bg-transparent text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition"
              />
              <div className="relative">
                <input 
                  type={showPassword ? "text" : "password"}
                  placeholder="Create Password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-border bg-transparent text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition pr-12"
                />
                <button 
                  type="button" 
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <input 
                type="tel" 
                placeholder="Phone Number" 
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl border border-border bg-transparent text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition"
              />
            </div>

            <hr className="border-border my-6" />

            {/* Trusted Contacts Section (From the design) */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-foreground font-[family-name:var(--font-playfair)] font-bold text-lg mb-2">
                <Shield size={18} className="text-primary" />
                Trusted Contacts
              </div>

              <div className="grid grid-cols-2 gap-3">
                <input 
                  type="text" 
                  placeholder="Contact Name" 
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-transparent text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary transition"
                />
                <input 
                  type="tel" 
                  placeholder="Phone" 
                  value={trustedPhone}
                  onChange={(e) => setTrustedPhone(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-transparent text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary transition"
                />
              </div>

              <div className="flex gap-3">
                <select className="flex-1 px-4 py-2.5 rounded-xl border border-border bg-transparent text-sm text-foreground focus:outline-none focus:border-primary transition appearance-none cursor-pointer">
                  <option>Mother</option>
                  <option>Father</option>
                  <option>Spouse</option>
                  <option>Sibling</option>
                  <option>Friend</option>
                  <option>Own Number (Recovery)</option>
                  <option>Other</option>
                </select>
                <button type="button" className="px-5 py-2.5 bg-[#2A2A2A] hover:bg-black text-white text-sm font-bold rounded-xl flex items-center gap-2 transition shadow-md">
                  <Plus size={16} /> Add
                </button>
              </div>
            </div>

            <hr className="border-border my-6" />

            {/* Captcha Verification */}
            <div className="space-y-4">
              <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-2 text-foreground font-[family-name:var(--font-playfair)] font-bold text-lg">
                  <ShieldAlert size={18} className="text-primary" />
                  Security Verification
                </div>
                <button type="button" onClick={generateCaptcha} className="text-primary text-xs font-bold hover:underline flex items-center gap-1">
                  <RefreshCw size={12} /> Refresh
                </button>
              </div>
              <div className="flex items-center gap-3">
                <div className="bg-white border border-border rounded-xl overflow-hidden shadow-inner shrink-0">
                  <canvas 
                    ref={canvasRef} 
                    width="150" 
                    height="48" 
                    className="cursor-pointer" 
                    onClick={generateCaptcha} 
                    title="Click to refresh CAPTCHA"
                  ></canvas>
                </div>
                <input 
                  type="text" 
                  placeholder="Enter code" 
                  value={captchaInput}
                  onChange={(e) => setCaptchaInput(e.target.value)}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-border bg-transparent text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition tracking-widest font-mono"
                />
              </div>
            </div>

            <button 
              type="submit"
              className="w-full mt-8 bg-primary hover:bg-[#A8863F] text-white font-bold text-lg py-4 rounded-xl shadow-lg shadow-primary/30 transition-all hover:-translate-y-1 flex items-center justify-center gap-2"
            >
              Create SightGuard Account <ChevronRight size={20} />
            </button>
            
          </form>

        </div>
      </div>
    </div>
  );
}
