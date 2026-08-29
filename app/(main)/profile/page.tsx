"use client";

import { useEffect, useState } from "react";
import { User, Mail, Shield, Clock, Edit2 } from "lucide-react";

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const currentUserEmail = localStorage.getItem("sightguard_current_user");
    const users = JSON.parse(localStorage.getItem("sightguard_users") || "[]");
    const foundUser = users.find((u: any) => u.email === currentUserEmail);
    
    if (foundUser) {
      setUser(foundUser);
    } else {
      // Fallback
      setUser({
        email: currentUserEmail || "Unknown",
        plan: localStorage.getItem("sightguard_plan") || "free",
        lastActive: new Date().toLocaleDateString()
      });
    }
  }, []);

  if (!user) return <div className="p-10 text-center animate-pulse">Loading Profile...</div>;

  const isPro = user.plan === "pro";

  return (
    <div className="p-6 md:p-10 max-w-4xl mx-auto animate-in fade-in duration-500">
      
      <div className="mb-8">
        <h1 className="text-3xl font-black text-foreground font-[family-name:var(--font-playfair)] tracking-tight">
          Your Profile
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Manage your personal information and account security.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        
        {/* Left Column: Avatar & Quick Info */}
        <div className="md:col-span-1">
          <div className="bg-card border border-border rounded-2xl p-6 shadow-sm flex flex-col items-center text-center">
            <div className="w-24 h-24 bg-gradient-to-br from-primary to-accent-purple rounded-full flex items-center justify-center shadow-lg shadow-primary/20 text-white mb-4">
              <User size={40} />
            </div>
            <h2 className="text-xl font-bold text-foreground truncate w-full">{user.email.split('@')[0]}</h2>
            <p className="text-xs text-muted-foreground truncate w-full mb-4">{user.email}</p>
            
            <div className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest ${isPro ? 'bg-primary/10 text-primary border border-primary/20' : 'bg-muted text-muted-foreground border border-border'}`}>
              {isPro ? "Pro Plan" : "Free Plan"}
            </div>
          </div>
        </div>

        {/* Right Column: Details */}
        <div className="md:col-span-2 space-y-6">
          
          <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
            <div className="p-5 border-b border-border flex justify-between items-center">
              <h3 className="font-bold text-foreground">Account Details</h3>
              <button className="text-primary text-sm font-medium hover:underline flex items-center gap-1">
                <Edit2 size={14} /> Edit
              </button>
            </div>
            
            <div className="p-5 space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center shrink-0">
                  <Mail size={18} className="text-muted-foreground" />
                </div>
                <div>
                  <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">Email Address</div>
                  <div className="text-foreground font-medium">{user.email}</div>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center shrink-0">
                  <Shield size={18} className="text-muted-foreground" />
                </div>
                <div>
                  <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">Security Level</div>
                  <div className="text-foreground font-medium">Standard Protection</div>
                  <div className="text-xs text-muted-foreground mt-1">OTP Login Enabled</div>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center shrink-0">
                  <Clock size={18} className="text-muted-foreground" />
                </div>
                <div>
                  <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">Last Active</div>
                  <div className="text-foreground font-medium">{user.lastActive || new Date().toLocaleDateString()}</div>
                </div>
              </div>
            </div>
          </div>
          
        </div>

      </div>

    </div>
  );
}
