"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { 
  LayoutDashboard, 
  Scan, 
  Cctv,
  User, 
  Settings, 
  LogOut,
  
  Sparkles,
  BarChart3, 
  CreditCard,
  ListTodo
} from "lucide-react";

export default function SidebarLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const isAuth = localStorage.getItem("sightguard_auth");
      if (!isAuth) {
        router.push("/login");
      }
    }
  }, [router]);

  const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Camera Tracking", href: "/camera-tracking", icon: Cctv },
    { name: "Detect", href: "/scan", icon: Scan },
    { name: "Locator AI", href: "/locator", icon: Sparkles },
    { name: "Lists", href: "/lists", icon: ListTodo },
    { name: "Analytics", href: "/analytics", icon: BarChart3 },
  ];

  const bottomItems = [
    { name: "Subscription", href: "/subscription", icon: CreditCard },
    { name: "Settings", href: "/settings", icon: Settings },
    { name: "Profile", href: "/profile", icon: User },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col md:flex-row">
      
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r border-border bg-card px-4 py-6">
        <div className="flex items-center gap-3 mb-10 px-2">
          <div className="w-8 h-8 bg-gradient-to-br from-primary to-accent-purple rounded-lg flex items-center justify-center shadow-lg">
            <Scan size={18} className="text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight">SightGuard</span>
        </div>

        <nav className="flex-1 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors font-medium text-sm ${
                  isActive 
                    ? "bg-accent-green/10 text-accent-green" 
                    : "text-muted-foreground hover:text-white hover:bg-muted"
                }`}
              >
                <Icon size={18} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto space-y-2 pt-6 border-t border-border">
          {bottomItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors font-medium text-sm ${
                  isActive 
                    ? "bg-accent-green/10 text-accent-green" 
                    : "text-muted-foreground hover:text-white hover:bg-muted"
                }`}
              >
                <Icon size={18} />
                {item.name}
              </Link>
            );
          })}
          <button 
            onClick={() => {
              localStorage.removeItem("sightguard_auth");
              router.push("/");
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors font-medium text-sm text-red-400 hover:text-red-300 hover:bg-red-400/10 mt-2"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto pb-20 md:pb-0">
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 border-t border-border bg-card z-50 px-6 py-3 flex items-center justify-between">
        {[...navItems.slice(0, 2), ...navItems.slice(3, 4)].map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex flex-col items-center gap-1 text-xs transition-colors ${
                isActive 
                  ? "text-accent-green" 
                  : "text-muted-foreground hover:text-white"
              }`}
            >
              <Icon size={20} className={isActive ? "drop-shadow-[0_0_8px_rgba(34,197,94,0.5)]" : ""} />
              <span className="font-medium">{item.name}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
