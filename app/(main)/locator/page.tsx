"use client";

import { useState, useRef, useEffect } from "react";
import { Sparkles, Send, Bot, User, Loader2 } from "lucide-react";
import { getLists } from "@/lib/db";
import Image from "next/image";

export default function LocatorPage() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<{role: string, content: string}[]>([
    { role: "model", content: "Hello! I am Locator AI, your advanced perceptive assistant. I have secure access to your visual inventory network. What have you lost?" }
  ]);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    
    const userMessage = { role: "user", content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const allLists = await getLists();
      
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: input,
          history: messages,
          contextData: allLists
        })
      });
      const data = await res.json();
      
      setMessages(prev => [...prev, { role: "model", content: data.response || data.error }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: "model", content: "Connection to Locator AI failed. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[100dvh] bg-background p-4 md:p-8 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row items-center justify-between mb-6 pb-6 border-b border-border shrink-0 gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-primary to-accent-purple rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20 text-white">
            <Sparkles size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-foreground font-[family-name:var(--font-playfair)]">Locator AI</h1>
            <p className="text-muted-foreground text-sm">Advanced computer vision retrieval</p>
          </div>
        </div>
        <Image src="/logo.png" alt="SightGuard" width={120} height={40} className="object-contain opacity-50" />
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto mb-6 pr-2 space-y-6">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} animate-in slide-in-from-bottom-2`}>
            
            <div className={`flex gap-3 max-w-[85%] md:max-w-[70%] ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
              
              {/* Avatar */}
              <div className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center shadow-sm ${msg.role === "user" ? "bg-foreground text-background" : "bg-primary/10 text-primary border border-primary/20"}`}>
                {msg.role === "user" ? <User size={16} /> : <Bot size={16} />}
              </div>

              {/* Message Bubble */}
              <div className={`p-4 rounded-2xl ${msg.role === "user" ? "bg-foreground text-background rounded-tr-sm" : "bg-card border border-border text-foreground rounded-tl-sm shadow-sm"}`}>
                
                {/* Parse Markdown-like formatting simply for the prototype */}
                {msg.content.split('\n').map((line, idx) => (
                  <p key={idx} className={line.trim() === "" ? "h-2" : "mb-1"}>
                    {line.replace(/\*\*(.*?)\*\*/g, '$1')}
                  </p>
                ))}
              </div>
            </div>

          </div>
        ))}

        {loading && (
          <div className="flex justify-start animate-in fade-in">
             <div className="flex gap-3 max-w-[85%] md:max-w-[70%]">
                <div className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-primary/10 text-primary border border-primary/20 shadow-sm">
                  <Bot size={16} />
                </div>
                <div className="p-4 rounded-2xl bg-card border border-border rounded-tl-sm shadow-sm flex items-center gap-2 text-muted-foreground">
                  <Loader2 size={16} className="animate-spin" /> Retrieving spatial memory...
                </div>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSend} className="shrink-0 relative">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-accent-purple/10 rounded-2xl blur-lg -z-10"></div>
        <div className="bg-card border border-border rounded-2xl shadow-lg p-2 flex items-center focus-within:border-primary focus-within:ring-1 focus-within:ring-primary transition-all">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="E.g., Where did I leave my keys?"
            className="flex-1 bg-transparent border-none px-4 py-3 focus:outline-none text-foreground placeholder:text-muted-foreground"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="w-12 h-12 bg-primary hover:bg-[#A8863F] text-white rounded-xl flex items-center justify-center transition-colors disabled:opacity-50 disabled:hover:bg-primary"
          >
            <Send size={20} />
          </button>
        </div>
      </form>

    </div>
  );
}
