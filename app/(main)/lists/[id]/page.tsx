"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Box, CheckCircle2, Clock, Share2, Trash2, Combine, X } from "lucide-react";
import { getListById, getLists, updateList, deleteList, InventoryList } from "@/lib/db";
import Link from "next/link";

export default function ListDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [list, setList] = useState<InventoryList | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Merge Modal State
  const [showMergeModal, setShowMergeModal] = useState(false);
  const [otherLists, setOtherLists] = useState<InventoryList[]>([]);
  const [isMerging, setIsMerging] = useState(false);

  useEffect(() => {
    async function loadData() {
      if (params.id) {
        const data = await getListById(params.id as string);
        if (data) setList(data);
      }
      setLoading(false);
    }
    loadData();
  }, [params.id]);

  const loadOtherLists = async () => {
    const all = await getLists();
    setOtherLists(all.filter(l => l.id !== list?.id));
    setShowMergeModal(true);
  };

  const handleMerge = async (targetList: InventoryList) => {
    if (!list) return;
    setIsMerging(true);
    
    // Combine items
    const mergedItems = [...targetList.items, ...list.items];
    const updatedTarget = { ...targetList, items: mergedItems };
    
    // Update target, delete current
    await updateList(targetList.id, updatedTarget);
    await deleteList(list.id);
    
    setShowMergeModal(false);
    router.push(`/lists/${targetList.id}`);
  };

  const handleDelete = async () => {
    if (!list) return;
    if (confirm("Are you sure you want to delete this list?")) {
      await deleteList(list.id);
      router.push("/dashboard");
    }
  };

  if (loading) {
    return <div className="p-10 flex justify-center text-muted-foreground">Loading list data...</div>;
  }

  if (!list) {
    return (
      <div className="p-10 text-center space-y-4">
        <h2 className="text-2xl font-bold text-foreground font-[family-name:var(--font-playfair)]">List not found</h2>
        <p className="text-muted-foreground">This scan data may have been deleted or merged.</p>
        <button onClick={() => router.push("/dashboard")} className="px-6 py-2 bg-primary text-white font-bold rounded-lg hover:bg-[#A8863F] transition">
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition mb-4 font-semibold tracking-wide">
            <ArrowLeft size={16} /> BACK TO DASHBOARD
          </Link>
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground mb-3 font-[family-name:var(--font-playfair)]">
            {list.name}
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground font-medium">
            <span className="flex items-center gap-1.5"><Clock size={16} /> {new Date(list.createdAt).toLocaleString()}</span>
            <span className="flex items-center gap-1.5"><Box size={16} /> {list.items.length} items detected</span>
          </div>
        </div>

        <div className="flex gap-3">
          <button 
            onClick={loadOtherLists}
            className="p-3 bg-card border border-border rounded-xl text-foreground hover:text-primary hover:border-primary transition shadow-sm flex items-center gap-2 font-bold text-sm"
          >
            <Combine size={20} /> Merge
          </button>
          <button className="p-3 bg-card border border-border rounded-xl text-foreground hover:text-primary hover:border-primary transition shadow-sm">
            <Share2 size={20} />
          </button>
          <button onClick={handleDelete} className="p-3 bg-red-50 text-red-600 border border-red-100 rounded-xl hover:bg-red-100 transition shadow-sm">
            <Trash2 size={20} />
          </button>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm text-center">
          <p className="text-xs text-muted-foreground uppercase tracking-widest font-bold mb-2">Total Items</p>
          <p className="text-4xl font-bold text-foreground font-[family-name:var(--font-playfair)]">{list.items.length}</p>
        </div>
        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm text-center">
          <p className="text-xs text-muted-foreground uppercase tracking-widest font-bold mb-2">High Confidence</p>
          <p className="text-4xl font-bold text-primary font-[family-name:var(--font-playfair)]">
            {list.items.filter(i => i.confidence >= 90).length}
          </p>
        </div>
      </div>

      {/* Item List */}
      <div className="bg-card border border-border rounded-3xl overflow-hidden shadow-md">
        <div className="p-6 md:px-8 border-b border-border bg-[#FDFBF7]">
          <h2 className="text-2xl font-bold text-foreground font-[family-name:var(--font-playfair)]">Detected Inventory</h2>
        </div>
        
        <div className="divide-y divide-border">
          {list.items.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">
              No objects were detected in this scan.
            </div>
          ) : (
            list.items.map((item, idx) => (
              <div key={idx} className="p-5 md:px-8 flex items-center justify-between hover:bg-muted transition-colors">
                <div className="flex items-center gap-5">
                  <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                    <CheckCircle2 size={24} />
                  </div>
                  <div>
                    <p className="font-bold text-lg text-foreground capitalize">{item.name}</p>
                    <p className="text-sm text-muted-foreground font-medium">Object Detected</p>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-accent-green/10 text-accent-green text-sm font-bold">
                    {item.confidence}% Match
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Merge Modal */}
      {showMergeModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-card w-full max-w-lg rounded-3xl p-6 md:p-8 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-foreground font-[family-name:var(--font-playfair)]">Merge List</h3>
              <button onClick={() => setShowMergeModal(false)} className="text-muted-foreground hover:text-foreground p-2">
                <X size={24} />
              </button>
            </div>
            
            <p className="text-muted-foreground mb-6 text-sm leading-relaxed">
              Select another list to merge this into. <br/>
              <span className="font-bold text-red-500">Warning:</span> This list will be deleted and its items will be appended to the selected list.
            </p>

            <div className="max-h-[300px] overflow-y-auto space-y-3 mb-6 pr-2">
              {otherLists.length === 0 ? (
                <div className="text-center p-6 text-muted-foreground border border-dashed border-border rounded-xl">
                  No other lists available to merge.
                </div>
              ) : (
                otherLists.map(other => (
                  <button 
                    key={other.id}
                    onClick={() => handleMerge(other)}
                    disabled={isMerging}
                    className="w-full flex items-center justify-between p-4 border border-border rounded-xl hover:border-primary hover:bg-primary/5 transition text-left disabled:opacity-50 group"
                  >
                    <div>
                      <div className="font-bold text-foreground group-hover:text-primary transition">{other.name}</div>
                      <div className="text-xs text-muted-foreground mt-1">{other.items.length} items • {new Date(other.createdAt).toLocaleDateString()}</div>
                    </div>
                    <Combine className="text-muted-foreground group-hover:text-primary" size={20} />
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
