"use client";

import { useEffect, useState } from "react";
import { getLists, InventoryList } from "@/lib/db";
import Link from "next/link";
import { Box, ArrowRight, MapPinOff, ListTodo, Plus } from "lucide-react";

export default function ListsPage() {
  const [lists, setLists] = useState<InventoryList[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const data = await getLists();
      setLists(data.sort((a, b) => b.createdAt - a.createdAt));
      setLoading(false);
    }
    load();
  }, []);

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto animate-in fade-in duration-500">
      
      <div className="flex justify-between items-center mb-8 pb-4 border-b border-border">
        <div>
          <h1 className="text-3xl font-black text-foreground font-[family-name:var(--font-playfair)] tracking-tight flex items-center gap-3">
            <ListTodo className="text-primary" size={32} /> All Lists
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Manage your visual inventory scans</p>
        </div>
        <Link 
          href="/scan" 
          className="bg-primary text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-opacity-90 shadow-md transition"
        >
          <Plus size={16} /> New Scan
        </Link>
      </div>

      {loading ? (
        <div className="bg-card border border-border rounded-2xl p-10 flex justify-center text-muted-foreground">
          Loading...
        </div>
      ) : lists.length === 0 ? (
        <div className="bg-card border border-border rounded-2xl p-16 flex flex-col items-center justify-center text-center shadow-sm">
          <MapPinOff size={48} className="text-muted-foreground mb-4 opacity-50" />
          <p className="text-muted-foreground">
            No lists yet. Start scanning to build your visual inventory!
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {lists.map(list => (
            <Link 
              href={`/lists/${list.id}`} 
              key={list.id}
              className="bg-card hover:bg-muted border border-border rounded-2xl p-6 flex items-center justify-between transition-colors shadow-sm group"
            >
              <div>
                <h3 className="font-bold text-foreground text-xl font-[family-name:var(--font-playfair)] mb-1 truncate max-w-[200px]">{list.name}</h3>
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1.5 font-medium"><Box size={14} /> {list.items.length} Items</span>
                  <span>•</span>
                  <span>{new Date(list.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="w-10 h-10 rounded-full bg-background group-hover:bg-primary group-hover:text-white flex items-center justify-center text-primary transition-all shrink-0">
                <ArrowRight size={18} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
