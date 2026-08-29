"use client";

import { CheckCircle2 } from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function SubscriptionPage() {
  const [currentPlan, setCurrentPlan] = useState<string>("free");
  const router = useRouter();

  useEffect(() => {
    setCurrentPlan(localStorage.getItem("sightguard_plan") || "free");
  }, []);

  const handleSubscribe = (planCode: string) => {
    router.push(`/checkout`);
  };

  return (
    <div className="p-6 md:p-10 max-w-4xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-widest mb-2">
          SightGuard Pro
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight text-foreground font-[family-name:var(--font-playfair)]">
          Unlock more lists
        </h1>
        <p className="text-muted-foreground text-lg">
          Current Plan: <span className="font-bold text-primary uppercase">{currentPlan}</span>. Upgrade to scan and save more.
        </p>
      </div>

      {/* Monthly Plans Section */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-center text-foreground font-[family-name:var(--font-playfair)]">Monthly Billing</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Basic Plan - Monthly */}
          <div className="bg-card border border-border rounded-3xl p-8 flex flex-col relative shadow-md hover:shadow-lg hover:border-primary/50 transition-all">
            <div className="text-muted-foreground text-sm font-bold uppercase tracking-widest mb-4">
              Basic Plan (Monthly)
            </div>
            <div className="flex items-baseline gap-2 mb-8 font-[family-name:var(--font-playfair)]">
              <span className="text-5xl font-black text-foreground">₹300</span>
              <span className="text-muted-foreground font-sans">/month</span>
            </div>
            <p className="text-muted-foreground text-sm mb-8">
              Perfect for home and small inventory needs.
            </p>

            <ul className="space-y-4 mb-8 flex-1">
              <li className="flex items-start gap-3">
                <CheckCircle2 size={20} className="text-primary shrink-0" />
                <span className="text-foreground text-sm">Up to 5 active lists</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 size={20} className="text-primary shrink-0" />
                <span className="text-foreground text-sm">Full scan history & analytics</span>
              </li>
            </ul>

            <button 
              onClick={() => handleSubscribe("basic")}
              className="w-full py-4 bg-background hover:bg-muted border border-border text-foreground font-bold rounded-xl transition-all shadow-sm hover:shadow"
            >
              {currentPlan === "basic" ? "Current Plan" : "Choose Basic Monthly"}
            </button>
          </div>

          {/* Pro Plan - Monthly */}
          <div className="bg-card border-2 border-primary rounded-3xl p-8 flex flex-col relative shadow-xl shadow-primary/10">
            <div className="absolute top-0 right-8 -translate-y-1/2 bg-primary text-white text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-widest shadow-md">
              Best Value
            </div>
            <div className="text-primary text-sm font-bold uppercase tracking-widest mb-4">
              Pro Plan (Monthly)
            </div>
            <div className="flex items-baseline gap-2 mb-8 font-[family-name:var(--font-playfair)]">
              <span className="text-5xl font-black text-foreground">₹700</span>
              <span className="text-muted-foreground font-sans">/month</span>
            </div>
            <p className="text-muted-foreground text-sm mb-8">
              For professionals and power users.
            </p>

            <ul className="space-y-4 mb-8 flex-1">
              <li className="flex items-start gap-3">
                <CheckCircle2 size={20} className="text-primary shrink-0" />
                <span className="text-foreground text-sm font-bold">Unlimited active lists</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 size={20} className="text-primary shrink-0" />
                <span className="text-foreground text-sm">Smart Hallway feature</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 size={20} className="text-primary shrink-0 opacity-50" />
                <span className="text-muted-foreground text-sm">Priority cloud sync (Coming Soon)</span>
              </li>
            </ul>

            <button 
              onClick={() => handleSubscribe("pro")}
              className="w-full py-4 bg-primary hover:bg-[#A8863F] text-white font-bold rounded-xl transition-all hover:scale-[1.02] shadow-lg shadow-primary/20"
            >
              {currentPlan === "pro" ? "Current Plan" : "Choose Pro Monthly"}
            </button>
          </div>
        </div>
      </div>

      <hr className="border-border opacity-50" />

      {/* Annual Plans Section */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-center text-foreground font-[family-name:var(--font-playfair)]">Annual Billing</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Basic Plan - Annual */}
          <div className="bg-card border border-border rounded-3xl p-8 flex flex-col relative shadow-md hover:shadow-lg hover:border-primary/50 transition-all">
            <div className="text-muted-foreground text-sm font-bold uppercase tracking-widest mb-4">
              Basic Plan (Annual)
            </div>
            <div className="flex items-baseline gap-2 mb-8 font-[family-name:var(--font-playfair)]">
              <span className="text-5xl font-black text-foreground">₹3,000</span>
              <span className="text-muted-foreground font-sans">/year</span>
            </div>
            <p className="text-muted-foreground text-sm mb-8">
              Perfect for home and small inventory needs.
            </p>

            <ul className="space-y-4 mb-8 flex-1">
              <li className="flex items-start gap-3">
                <CheckCircle2 size={20} className="text-primary shrink-0" />
                <span className="text-foreground text-sm">Up to 5 active lists</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 size={20} className="text-primary shrink-0" />
                <span className="text-foreground text-sm">Full scan history & analytics</span>
              </li>
            </ul>

            <button 
              onClick={() => handleSubscribe("basic")}
              className="w-full py-4 bg-background hover:bg-muted border border-border text-foreground font-bold rounded-xl transition-all shadow-sm hover:shadow"
            >
              {currentPlan === "basic" ? "Current Plan" : "Choose Basic Annual"}
            </button>
          </div>

          {/* Pro Plan - Annual */}
          <div className="bg-card border-2 border-primary rounded-3xl p-8 flex flex-col relative shadow-xl shadow-primary/10">
            <div className="absolute top-0 right-8 -translate-y-1/2 bg-primary text-white text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-widest shadow-md">
              Save ₹400
            </div>
            <div className="text-primary text-sm font-bold uppercase tracking-widest mb-4">
              Pro Plan (Annual)
            </div>
            <div className="flex items-baseline gap-2 mb-8 font-[family-name:var(--font-playfair)]">
              <span className="text-5xl font-black text-foreground">₹8,000</span>
              <span className="text-muted-foreground font-sans">/year</span>
            </div>
            <p className="text-muted-foreground text-sm mb-8">
              For professionals and power users.
            </p>

            <ul className="space-y-4 mb-8 flex-1">
              <li className="flex items-start gap-3">
                <CheckCircle2 size={20} className="text-primary shrink-0" />
                <span className="text-foreground text-sm font-bold">Unlimited active lists</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 size={20} className="text-primary shrink-0" />
                <span className="text-foreground text-sm">Smart Hallway feature</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 size={20} className="text-primary shrink-0 opacity-50" />
                <span className="text-muted-foreground text-sm">Priority cloud sync (Coming Soon)</span>
              </li>
            </ul>

            <button 
              onClick={() => handleSubscribe("pro")}
              className="w-full py-4 bg-primary hover:bg-[#A8863F] text-white font-bold rounded-xl transition-all hover:scale-[1.02] shadow-lg shadow-primary/20"
            >
              {currentPlan === "pro" ? "Current Plan" : "Choose Pro Annual"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
