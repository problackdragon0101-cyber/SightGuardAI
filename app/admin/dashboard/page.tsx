"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Users, Download, Loader2 } from "lucide-react";
import { getLists } from "@/lib/db";

type UserData = {
  id: string;
  email: string;
  plan: string;
  lists: number;
  lastActive: string;
};

export default function AdminDashboard() {
  const router = useRouter();
  const [users, setUsers] = useState<UserData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Auth Guard
    if (typeof window !== "undefined") {
      if (!localStorage.getItem("admin_auth")) {
        router.push("/admin");
        return;
      }

      // Load data
      const loadData = () => {
        try {
          const storedUsers = JSON.parse(localStorage.getItem("sightguard_users") || "[]");
          setUsers(storedUsers);
        } catch (error) {
          console.error(error);
        } finally {
          setIsLoading(false);
        }
      };

      loadData();
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("admin_auth");
    router.push("/admin");
  };

  const downloadCSV = () => {
    const headers = ["User ID", "Email", "Plan", "Lists Created", "Last Active"];
    const csvContent = [
      headers.join(","),
      ...users.map(u => `${u.id},${u.email},${u.plan.toUpperCase()},${u.lists},${u.lastActive}`)
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `SightGuard_Users_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (isLoading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-border pb-6">
        <div>
          <h1 className="text-3xl font-black text-foreground font-[family-name:var(--font-playfair)] tracking-tight mb-2">
            Users Overview
          </h1>
          <p className="text-muted-foreground">
            Manage user subscriptions and list activity.
          </p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={downloadCSV}
            className="px-4 py-2 bg-primary/10 text-primary border border-primary/30 hover:bg-primary hover:text-white transition rounded-lg flex items-center gap-2 font-bold text-sm"
          >
            <Download size={16} />
            Download Excel Report
          </button>
          <button 
            onClick={handleLogout}
            className="px-4 py-2 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition rounded-lg font-bold text-sm"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-card border border-border p-6 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-500/10 text-blue-400 rounded-full flex items-center justify-center">
            <Users size={24} />
          </div>
          <div>
            <p className="text-muted-foreground text-xs font-bold uppercase tracking-wider">Total Users</p>
            <p className="text-3xl font-black">{users.length}</p>
          </div>
        </div>
        <div className="bg-card border border-border p-6 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center">
            <span className="font-black text-xl">✦</span>
          </div>
          <div>
            <p className="text-muted-foreground text-xs font-bold uppercase tracking-wider">Pro Users</p>
            <p className="text-3xl font-black">{users.filter(u => u.plan === 'pro').length}</p>
          </div>
        </div>
        <div className="bg-card border border-border p-6 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-green-500/10 text-green-400 rounded-full flex items-center justify-center">
            <span className="font-black text-xl">✓</span>
          </div>
          <div>
            <p className="text-muted-foreground text-xs font-bold uppercase tracking-wider">Active Today</p>
            <p className="text-3xl font-black">{users.filter(u => u.lastActive === new Date().toLocaleDateString()).length}</p>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-muted/50 border-b border-border">
                <th className="px-6 py-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">User / Email</th>
                <th className="px-6 py-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">Plan</th>
                <th className="px-6 py-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">Lists Created</th>
                <th className="px-6 py-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">Last Active</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-muted/30 transition">
                  <td className="px-6 py-4">
                    <div className="font-bold text-foreground">{user.email}</div>
                    <div className="text-xs text-muted-foreground">{user.id}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest ${
                      user.plan === 'pro' ? 'bg-primary text-white shadow-[0_0_10px_rgba(193,155,76,0.4)]' :
                      user.plan === 'basic' ? 'bg-foreground text-background' :
                      'bg-muted text-muted-foreground'
                    }`}>
                      {user.plan}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-mono">
                    {user.lists}
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">
                    {user.lastActive}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
    </div>
  );
}
