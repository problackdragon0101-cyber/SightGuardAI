"use client";

import { Scan } from "lucide-react";
import Link from "next/link";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      <header className="border-b border-border bg-card px-6 py-4 flex items-center justify-between shadow-sm z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-primary to-accent-purple rounded-lg flex items-center justify-center shadow-lg">
            <Scan size={18} className="text-white" />
          </div>
          <span className="font-bold text-xl tracking-tight text-foreground font-[family-name:var(--font-playfair)]">
            SightGuard Admin
          </span>
        </div>
        <Link href="/" className="text-sm font-medium text-muted-foreground hover:text-white transition">
          Return to App
        </Link>
      </header>
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
