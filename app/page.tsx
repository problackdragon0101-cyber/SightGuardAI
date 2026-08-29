"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Box, Eye, LayoutList, ShieldCheck } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (localStorage.getItem("sightguard_auth") === "true") {
      router.push("/dashboard");
    }
  }, [router]);

  if (!mounted) return null; // Avoid hydration mismatch

  return (
    <div className="min-h-screen bg-background text-foreground font-sans flex flex-col items-center justify-center p-6 relative overflow-hidden">
      
      {/* Decorative Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-accent-green/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Main Content Card */}
      <div className="max-w-2xl w-full bg-card/90 backdrop-blur-xl border border-border rounded-[2rem] p-8 md:p-12 shadow-xl relative z-10 animate-in zoom-in-95 duration-700">
        
        {/* Logo and Branding */}
        <div className="flex flex-col items-center text-center space-y-6 mb-10">
          <div className="relative">
            <Image src="/logo.png" alt="Detect Organize Thrive" width={240} height={120} className="object-contain drop-shadow-sm" />
          </div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight text-foreground font-[family-name:var(--font-playfair)]">
            SightGuard AI
          </h1>
          <p className="text-lg text-muted-foreground max-w-lg">
            AI that sees, organizes, and simplifies your world. Set up your premium visual inventory network.
          </p>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
          {[
            { icon: Eye, title: "Real-time Detection", desc: "Instant visual recognition via TFJS" },
            { icon: LayoutList, title: "Smart Organization", desc: "Auto-categorized inventory lists" },
            { icon: ShieldCheck, title: "Private & Offline", desc: "On-device processing & local DB" },
            { icon: Box, title: "Deep Analysis", desc: "Powered by Gemini 1.5 Vision" },
          ].map((feature, idx) => (
            <div key={idx} className="flex items-start gap-4 p-4 rounded-2xl bg-muted/50 border border-border hover:bg-muted transition-colors">
              <div className="p-3 bg-background rounded-xl shadow-sm text-primary">
                <feature.icon size={20} />
              </div>
              <div>
                <h3 className="font-bold text-foreground mb-1 font-[family-name:var(--font-playfair)]">{feature.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{feature.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Call to Action */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-center">
          <Link 
            href="/signup"
            className="w-full sm:w-auto px-8 py-4 bg-primary hover:bg-[#A8863F] text-white font-bold rounded-xl shadow-lg shadow-primary/30 transition-all hover:scale-105 flex justify-center text-lg"
          >
            Create Account
          </Link>
          <Link 
            href="/login"
            className="w-full sm:w-auto px-10 py-4 bg-transparent border-2 border-primary text-primary hover:bg-primary hover:text-white font-bold rounded-xl transition-all flex justify-center text-lg"
          >
            Login
          </Link>
        </div>

      </div>
      
      {/* Footer text */}
      <p className="mt-8 text-sm text-muted-foreground opacity-80 font-medium">
        Secure • Local • Intelligent
      </p>
    </div>
  );
}
