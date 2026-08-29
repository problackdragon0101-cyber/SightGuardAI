"use client";

import { useState, useEffect } from "react";
import { KeyRound, Save } from "lucide-react";

export default function SettingsPage() {
  const [geminiKey, setGeminiKey] = useState("");
  const [openRouterKey, setOpenRouterKey] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    // Load keys from localStorage on mount, fallback to env vars
    const storedGemini = localStorage.getItem("GEMINI_API_KEY") || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    const storedOpenRouter = localStorage.getItem("OPENROUTER_API_KEY") || process.env.NEXT_PUBLIC_OPENROUTER_API_KEY;
    
    if (storedGemini) setGeminiKey(storedGemini);
    if (storedOpenRouter) setOpenRouterKey(storedOpenRouter);
  }, []);

  const handleSave = () => {
    localStorage.setItem("GEMINI_API_KEY", geminiKey);
    localStorage.setItem("OPENROUTER_API_KEY", openRouterKey);
    
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="p-6 md:p-10 max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white mb-1">
          Settings
        </h1>
        <p className="text-muted-foreground">
          Manage your AI models and preferences
        </p>
      </div>

      {/* API Keys Configuration */}
      <div className="bg-card border border-border rounded-3xl p-8 shadow-lg">
        <div className="flex items-center gap-3 mb-6 border-b border-border pb-4">
          <KeyRound size={24} className="text-accent-purple" />
          <h2 className="text-xl font-bold text-white">API Configuration</h2>
        </div>

        <p className="text-muted-foreground text-sm mb-6">
          Your API keys are stored securely in your browser's local storage and are never sent to our servers.
        </p>

        <div className="space-y-6">
          {/* Gemini Key */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-white uppercase tracking-widest">
              Gemini API Key (Primary)
            </label>
            <input
              type="password"
              placeholder="AIzaSy..."
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              className="w-full px-4 py-3 bg-background border border-border rounded-xl text-white placeholder-muted-foreground focus:outline-none focus:border-primary transition-colors"
            />
            <p className="text-xs text-muted-foreground">
              Used for deep scene analysis and object classification using Gemini Flash.
            </p>
          </div>

          {/* OpenRouter Key */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-white uppercase tracking-widest">
              OpenRouter API Key (Fallback)
            </label>
            <input
              type="password"
              placeholder="sk-or-v1-..."
              value={openRouterKey}
              onChange={(e) => setOpenRouterKey(e.target.value)}
              className="w-full px-4 py-3 bg-background border border-border rounded-xl text-white placeholder-muted-foreground focus:outline-none focus:border-primary transition-colors"
            />
            <p className="text-xs text-muted-foreground">
              Used automatically if Gemini is unavailable or rate-limited.
            </p>
          </div>

          <button
            onClick={handleSave}
            className="flex items-center justify-center gap-2 w-full md:w-auto px-8 py-3 bg-primary hover:bg-blue-600 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-500/20"
          >
            <Save size={18} />
            {saved ? "Saved Successfully!" : "Save Configuration"}
          </button>
        </div>
      </div>
    </div>
  );
}
