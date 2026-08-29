"use client";

import { useState, useRef, useEffect } from "react";
import { Camera, Settings, Maximize, Circle, AlertCircle, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as tf from '@tensorflow/tfjs';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import { saveList, getLists } from "@/lib/db";

type LocalDetection = {
  class: string;
  score: number;
  bbox: [number, number, number, number];
};

export default function ScanPage() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [modelLoaded, setModelLoaded] = useState(false);
  
  const [localDetections, setLocalDetections] = useState<LocalDetection[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Save Modal State
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [listName, setListName] = useState("");
  const [capturedBase64, setCapturedBase64] = useState<string | null>(null);

  const modelRef = useRef<cocoSsd.ObjectDetection | null>(null);
  const requestRef = useRef<number>(0);

  useEffect(() => {
    const loadModel = async () => {
      try {
        await tf.ready();
        const loadedModel = await cocoSsd.load({ base: 'lite_mobilenet_v2' });
        modelRef.current = loadedModel;
        setModelLoaded(true);
      } catch (err) {
        console.error("Failed to load TF model", err);
      }
    };
    loadModel();
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setHasPermission(true);
    } catch (err) {
      console.error("Error accessing camera:", err);
      setHasPermission(false);
    }
  };

  useEffect(() => {
    startCamera();
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
        tracks.forEach(track => track.stop());
      }
      cancelAnimationFrame(requestRef.current);
    };
     
  }, []);

  const detectFrame = async () => {
    if (videoRef.current && modelRef.current && isScanning && videoRef.current.readyState === 4) {
      const predictions = await modelRef.current.detect(videoRef.current);
      setLocalDetections(predictions);
    }
    requestRef.current = requestAnimationFrame(detectFrame);
  };

  useEffect(() => {
    if (isScanning && modelLoaded) {
      requestRef.current = requestAnimationFrame(detectFrame);
    } else {
       
      setLocalDetections([]);
      cancelAnimationFrame(requestRef.current);
    }
    return () => cancelAnimationFrame(requestRef.current);
     
  }, [isScanning, modelLoaded]);

  const handleStopRecording = async () => {
    if (!videoRef.current) return;
    setIsScanning(false); // Pause local tracking

    // Check limits
    const currentLists = await getLists();
    const currentPlan = localStorage.getItem("sightguard_plan") || "free";
    
    if (currentPlan === "free" && currentLists.length >= 1) {
      setShowUpgradeModal(true);
      return;
    }
    
    if (currentPlan === "basic" && currentLists.length >= 5) {
      setShowUpgradeModal(true);
      return;
    }
    
    // Capture Frame
    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    const base64Data = canvas.toDataURL("image/jpeg").split(",")[1];
    
    setCapturedBase64(base64Data);
    
    // Default list name
    setListName(`Scan ${new Date().toLocaleTimeString()}`);
    setShowSaveModal(true);
  };

  const analyzeAndSave = async () => {
    if (!capturedBase64) return;
    
    setErrorMsg(null);
    setIsAnalyzing(true);

    const geminiKey = localStorage.getItem("GEMINI_API_KEY") || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    const openRouterKey = localStorage.getItem("OPENROUTER_API_KEY") || process.env.NEXT_PUBLIC_OPENROUTER_API_KEY;

    if (!geminiKey && !openRouterKey) {
      setErrorMsg("No API keys found. Please add them in Settings.");
      setIsAnalyzing(false);
      setShowSaveModal(false);
      return;
    }

    const prompt = `Carefully analyze this image. Identify ONLY the specific objects and people that are clearly and unmistakably visible in the frame. DO NOT hallucinate, guess, or infer items based on the context (e.g. do not assume there is a bed just because it looks like a bedroom). If you only see a person, only list the person. Return ONLY a raw JSON array of objects, where each object has a "name" (string) and "confidence" (number between 0 and 100). Do not use markdown blocks. Example: [{"name": "Person", "confidence": 99}]`;
    
    let parsedData = null;

    try {
      if (geminiKey) {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }, { inlineData: { mimeType: "image/jpeg", data: capturedBase64 } }] }]
          })
        });

        if (res.ok) {
          const data = await res.json();
          const textResponse = data.candidates[0].content.parts[0].text;
          const cleanJson = textResponse.replace(/```json/g, '').replace(/```/g, '').trim();
          parsedData = JSON.parse(cleanJson);
        }
      }
    } catch (err) {
      console.warn("Gemini failed", err);
    }

    // Fallback
    if (!parsedData && openRouterKey) {
      try {
        const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: { "Authorization": `Bearer ${openRouterKey}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "openai/gpt-4o-mini",
            messages: [{ role: "user", content: [{ type: "text", text: prompt }, { type: "image_url", image_url: { url: `data:image/jpeg;base64,${capturedBase64}` } }] }]
          })
        });
        if (res.ok) {
          const data = await res.json();
          const textResponse = data.choices[0].message.content;
          const cleanJson = textResponse.replace(/```json/g, '').replace(/```/g, '').trim();
          parsedData = JSON.parse(cleanJson);
        }
      } catch (err) {
        console.error("OpenRouter fallback failed", err);
      }
    }

    if (parsedData) {
      // Save to IndexedDB globally
      const listId = `list_${Date.now()}`;
      await saveList({
        id: listId,
        name: listName || `Scan ${new Date().toLocaleTimeString()}`,
        createdAt: Date.now(),
        items: parsedData
      });
      
      // Update real-time user database count
      const users = JSON.parse(localStorage.getItem("sightguard_users") || "[]");
      const currentUserEmail = localStorage.getItem("sightguard_current_user");
      const user = users.find((u: any) => u.email === currentUserEmail);
      if (user) {
        user.lists = (user.lists || 0) + 1;
        localStorage.setItem("sightguard_users", JSON.stringify(users));
      }

      // Redirect to the newly created list
      router.push(`/lists/${listId}`);
    } else {
      setErrorMsg("AI Analysis failed. Check your API keys and network.");
      setIsAnalyzing(false);
      setShowSaveModal(false);
      setIsScanning(true); // resume scanning on failure
    }
  };

  return (
    <div className="fixed inset-0 bg-black flex flex-col text-white font-sans overflow-hidden">
      
      {/* Video Stream */}
      <video 
        ref={videoRef}
        autoPlay 
        playsInline 
        muted 
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* Local Bounding Boxes (TFJS) */}
      {isScanning && localDetections.map((det, idx) => {
         
        const vWidth = videoRef.current?.videoWidth || 640;
         
        const vHeight = videoRef.current?.videoHeight || 480;
        const left = (det.bbox[0] / vWidth) * 100;
        const top = (det.bbox[1] / vHeight) * 100;
        const width = (det.bbox[2] / vWidth) * 100;
        const height = (det.bbox[3] / vHeight) * 100;

        return (
          <div 
            key={idx}
            className="absolute border-2 border-primary shadow-[0_0_10px_rgba(193,155,76,0.5)] transition-all duration-75 z-10"
            style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` }}
          >
            <div className="absolute top-0 left-0 -translate-y-full bg-primary text-white text-[10px] font-bold px-1 py-0.5 whitespace-nowrap">
              {det.class} {Math.round(det.score * 100)}%
            </div>
          </div>
        );
      })}

      {/* Top Floating Navigation */}
      <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/80 to-transparent z-20 flex items-center justify-between pointer-events-auto">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="w-10 h-10 bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-black/60 transition text-white">
            <span className="text-xl font-bold">←</span>
          </Link>
          <div className="flex flex-col drop-shadow-md">
            <p className="text-xs text-primary flex items-center gap-1 font-bold">
              <Circle size={8} fill="currentColor" className={isScanning ? "animate-pulse text-red-500" : "text-primary"} /> 
              {hasPermission ? (modelLoaded ? (isScanning ? "Recording..." : "Ready") : "Loading Model...") : "Camera Offline"}
            </p>
          </div>
        </div>
        
        <Link href="/settings" className="w-10 h-10 bg-black/40 backdrop-blur-md hover:bg-black/60 rounded-full transition flex items-center justify-center text-white">
          <Settings size={18} />
        </Link>
      </div>

      {/* Error Msg Overlay */}
      {errorMsg && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 bg-red-500/90 text-white text-sm px-4 py-2 rounded-lg z-30 animate-in fade-in shadow-xl">
          {errorMsg}
        </div>
      )}

      {/* Target Reticle */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
        <Maximize size={64} className="text-white opacity-40 mix-blend-overlay" />
      </div>

      {/* Save Modal Overlay */}
      {showSaveModal && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80 z-40 backdrop-blur-sm p-4 pointer-events-auto">
          <div className="bg-card w-full max-w-sm rounded-[2rem] p-6 shadow-2xl animate-in zoom-in-95 duration-300">
            <h3 className="text-2xl font-bold text-foreground font-[family-name:var(--font-playfair)] mb-2">Save Scan</h3>
            <p className="text-muted-foreground text-sm mb-6">Give your visual inventory list a name.</p>
            
            <input 
              type="text" 
              value={listName}
              onChange={(e) => setListName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-border bg-transparent text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary mb-6 transition"
              autoFocus
            />

            <div className="flex gap-3">
              <button 
                onClick={() => { setShowSaveModal(false); setIsScanning(true); }}
                className="flex-1 py-3 font-bold text-muted-foreground hover:bg-muted rounded-xl transition"
                disabled={isAnalyzing}
              >
                Cancel
              </button>
              <button 
                onClick={analyzeAndSave}
                disabled={isAnalyzing}
                className="flex-[2] py-3 bg-primary hover:bg-[#A8863F] text-white font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
              >
                {isAnalyzing ? <><Loader2 size={18} className="animate-spin" /> Analyzing...</> : "Analyze & Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upgrade Modal Overlay */}
      {showUpgradeModal && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80 z-40 backdrop-blur-sm p-4 pointer-events-auto">
          <div className="bg-[#111111] border border-gray-800 w-full max-w-sm rounded-[2rem] p-6 shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-2xl font-bold text-white flex items-center gap-2">
                <span className="text-primary">✦</span> Upgrade Plan
              </h3>
              <button onClick={() => { setShowUpgradeModal(false); setIsScanning(true); }} className="text-gray-500 hover:text-white">✕</button>
            </div>
            <p className="text-gray-400 text-sm mb-8">
              You have reached the maximum number of lists allowed on your current plan. Upgrade to unlock more lists and scanning capabilities.
            </p>

            <button 
              onClick={() => router.push("/subscription")}
              className="w-full py-4 bg-primary hover:bg-[#A8863F] text-white font-bold rounded-xl shadow-[0_0_15px_rgba(193,155,76,0.3)] transition-all flex items-center justify-center gap-2"
            >
              ✦ See plans
            </button>
          </div>
        </div>
      )}

      {/* Bottom Floating Controls */}
      {!showSaveModal && (
        <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black via-black/80 to-transparent z-20 flex flex-col items-center pb-10 pointer-events-auto">
          <div className="w-full flex justify-center">
            
            <button 
              onClick={() => {
                if (isScanning) {
                  handleStopRecording();
                } else {
                  setIsScanning(true);
                }
              }}
              disabled={!modelLoaded || isAnalyzing}
              className={`w-20 h-20 rounded-full flex items-center justify-center shadow-2xl transition-all border-4 ${
                !modelLoaded || isAnalyzing ? 'bg-gray-800 border-gray-600 opacity-50' :
                isScanning 
                  ? 'bg-red-500 border-red-400 shadow-red-500/40 animate-pulse' 
                  : 'bg-primary border-[#EAE0CA] shadow-primary/40 hover:scale-105'
              }`}
            >
              {isScanning ? (
                <div className="w-6 h-6 bg-white rounded-sm" />
              ) : (
                <Camera size={30} className="text-white" />
              )}
            </button>

          </div>
          
          <p className="mt-6 text-xs font-medium text-white/80 tracking-wide text-center drop-shadow-md">
            {isScanning ? "Recording... Tap red square to stop and save." : "Tap to start recording objects in real-time."}
          </p>
        </div>
      )}

      {/* Camera Denied Overlay */}
      {hasPermission === false && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 z-50 text-center p-6 backdrop-blur-md">
          <AlertCircle size={64} className="text-red-500 mb-6" />
          <h2 className="text-3xl font-black mb-2">Access Denied</h2>
          <p className="text-muted-foreground max-w-sm">
            Please allow camera permissions in your browser.
          </p>
          <button onClick={startCamera} className="mt-8 py-3 px-8 font-bold bg-primary text-white rounded-xl hover:bg-blue-600 transition">
            Grant Permission
          </button>
        </div>
      )}
    </div>
  );
}
