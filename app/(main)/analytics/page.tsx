import { BarChart2 } from "lucide-react";

export default function AnalyticsPage() {
  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white mb-1">
          Analytics
        </h1>
        <p className="text-muted-foreground">
          Detection insights across all lists
        </p>
      </div>

      {/* Empty State */}
      <div className="bg-card border border-border rounded-2xl p-20 flex flex-col items-center justify-center text-center shadow-lg">
        <BarChart2 size={56} className="text-muted-foreground mb-6 opacity-40" />
        <p className="text-muted-foreground text-lg">
          No detection data yet. Start scanning to see analytics!
        </p>
      </div>

    </div>
  );
}
