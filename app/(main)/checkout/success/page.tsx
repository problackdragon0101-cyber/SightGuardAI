"use client";
import { useEffect, useState, Suspense } from "react";
import { CheckCircle2, ArrowRight, Loader2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function SuccessContent() {
  const [upgraded, setUpgraded] = useState(false);
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');

  useEffect(() => {
    if (sessionId) {
      // Upgrade logic
      localStorage.setItem("sightguard_plan", "pro");
      
      const currentUserEmail = localStorage.getItem("sightguard_current_user");
      const users = JSON.parse(localStorage.getItem("sightguard_users") || "[]");
      const user = users.find((u: any) => u.email === currentUserEmail);
      if (user) {
        user.plan = "pro";
        localStorage.setItem("sightguard_users", JSON.stringify(users));
      }
      
      setUpgraded(true);
    }
  }, [sessionId]);

  return (
    <div className="flex flex-col items-center justify-center h-[80vh] px-4 animate-in fade-in zoom-in duration-500">
      <div className="w-24 h-24 bg-green-500/10 border border-green-500/20 rounded-full flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(34,197,94,0.3)]">
        <CheckCircle2 size={48} className="text-green-500" />
      </div>
      <h1 className="text-4xl font-black text-foreground font-[family-name:var(--font-playfair)] mb-4 text-center">
        Payment Successful!
      </h1>
      <p className="text-muted-foreground text-lg text-center max-w-md mb-8">
        Welcome to SightGuard Pro. Your account has been upgraded. The Smart Hallway AI and unlimited lists are now unlocked.
      </p>
      
      <Link href="/camera-tracking" className="bg-primary text-white font-bold px-8 py-4 rounded-xl flex items-center gap-2 hover:bg-opacity-90 shadow-lg hover:shadow-primary/30 transition-all hover:-translate-y-1">
        Enter Control Room <ArrowRight size={20} />
      </Link>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<div className="flex justify-center items-center h-[80vh]"><Loader2 className="animate-spin text-primary" size={48} /></div>}>
      <SuccessContent />
    </Suspense>
  );
}
