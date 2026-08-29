"use client";

import { useEffect, useState } from "react";
import { MapPin, Box, Layers, Camera, MapPinOff, ArrowRight } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { getLists, InventoryList, mergeLists } from "@/lib/db";

export default function DashboardPage() {
  const [lists, setLists] = useState<InventoryList[]>([]);
  const [loading, setLoading] = useState(true);

  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  async function load() {
    const data = await getLists();
    setLists(data.sort((a, b) => b.createdAt - a.createdAt));
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDraggedId(id);
    e.dataTransfer.setData("text/plain", id);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent, id: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (draggedId && draggedId !== id) {
      setDragOverId(id);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    setDragOverId(null);
  };

  const handleDrop = async (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    setDragOverId(null);
    const sourceId = e.dataTransfer.getData("text/plain");

    if (sourceId && sourceId !== targetId) {
      // Optimistically update UI
      setLists(prev => {
        const source = prev.find(l => l.id === sourceId);
        if (!source) return prev;
        return prev.filter(l => l.id !== sourceId).map(l => {
          if (l.id === targetId) {
            return { ...l, items: [...l.items, ...source.items] };
          }
          return l;
        });
      });
      await mergeLists(sourceId, targetId);
    }
    setDraggedId(null);
  };

  const totalObjects = lists.reduce((sum, list) => sum + list.items.length, 0);

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Header with Logo */}
      <div className="flex flex-col items-center text-center space-y-4 mb-8">
        <Image src="/logo.png" alt="Detect Organize Thrive" width={200} height={100} className="object-contain" />
        <h1 className="text-4xl font-extrabold tracking-tight text-foreground font-[family-name:var(--font-playfair)]">
          Welcome to SightGuard
        </h1>
        <p className="text-muted-foreground">
          Set up your premium visual inventory network
        </p>
      </div>

      {/* Actions */}
      <div className="flex justify-center mb-8">
        <Link 
          href="/scan"
          className="w-full md:w-auto px-10 bg-primary hover:bg-[#A8863F] text-white font-bold text-lg rounded-xl py-4 flex items-center justify-center gap-3 shadow-lg shadow-primary/30 transition-all hover:-translate-y-1"
        >
          <Camera size={22} />
          Start New Scan
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: "Total Lists", value: loading ? "-" : lists.length, icon: MapPin },
          { label: "Objects Detected", value: loading ? "-" : totalObjects, icon: Box },
          { label: "AI Scans", value: loading ? "-" : lists.length, icon: Layers },
        ].map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div 
              key={i} 
              className="bg-card border border-border rounded-2xl p-6 flex flex-col items-center justify-center text-center shadow-md hover:shadow-lg transition-shadow"
            >
              <Icon size={24} className="text-primary mb-3" />
              <div className="text-3xl font-bold text-foreground mb-1 font-[family-name:var(--font-playfair)]">{stat.value}</div>
              <div className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                {stat.label}
              </div>
            </div>
          );
        })}
      </div>

      {/* Lists Section */}
      <div className="pt-8">
        <h2 className="text-2xl font-bold text-foreground font-[family-name:var(--font-playfair)] mb-6 flex items-center gap-2">
          <Layers className="text-primary" /> Your Recent Lists
        </h2>
        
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
          <div className="grid gap-4">
            {lists.map(list => (
              <Link 
                href={`/lists/${list.id}`} 
                key={list.id}
                draggable
                onDragStart={(e) => handleDragStart(e, list.id)}
                onDragOver={(e) => handleDragOver(e, list.id)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, list.id)}
                className={`bg-card hover:bg-muted border ${dragOverId === list.id ? 'border-dashed border-primary bg-primary/5 scale-[1.02]' : 'border-border'} ${draggedId === list.id ? 'opacity-50' : 'opacity-100'} rounded-2xl p-6 flex items-center justify-between transition-all shadow-sm group`}
              >
                <div>
                  <h3 className="font-bold text-foreground text-xl font-[family-name:var(--font-playfair)] mb-1">{list.name}</h3>
                  <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1.5 font-medium"><Box size={14} /> {list.items.length} Items</span>
                    <span>•</span>
                    <span>{new Date(list.createdAt).toLocaleDateString()} {new Date(list.createdAt).toLocaleTimeString()}</span>
                  </div>
                </div>
                <div className="w-12 h-12 rounded-full bg-background group-hover:bg-primary group-hover:text-white flex items-center justify-center text-primary transition-all">
                  <ArrowRight size={20} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
