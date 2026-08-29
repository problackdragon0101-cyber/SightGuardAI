"use client";

import { useState, useEffect, useRef } from "react";
import { Video, Activity, Server, Clock, RefreshCw, Lock, ArrowRight, ShieldCheck, Maximize, Minimize, AlertTriangle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as tf from "@tensorflow/tfjs";
import * as cocoSsd from "@tensorflow-models/coco-ssd";

const SAFETY_HEURISTICS: Record<string, string> = {
  person: "attention",
  backpack: "warning",
  handbag: "warning",
  suitcase: "warning",
  knife: "danger",
  gun: "danger",
  "cell phone": "safe",
  laptop: "safe",
  bottle: "safe",
  cup: "safe",
  keys: "safe"
};

const getSafetyStatus = (className: string) => SAFETY_HEURISTICS[className] || "safe";

// Helper Component for a single camera feed
function LiveCameraFeed({ device, isPro }: { device: MediaDeviceInfo, isPro: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const [error, setError] = useState("");
  const [modelLoading, setModelLoading] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [events, setEvents] = useState<{id: string, name: string, status: string, time: string}[]>([]);
  const lastLoggedTimes = useRef<Map<string, number>>(new Map());

  // Handle Fullscreen toggle
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().catch(err => {
        console.error("Error attempting to enable fullscreen:", err);
      });
    } else {
      document.exitFullscreen();
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let model: cocoSsd.ObjectDetection | null = null;
    let animationId: number;
    let isMounted = true;
    
    async function startStreamAndAI() {
      try {
        // 1. Start Stream
        stream = await navigator.mediaDevices.getUserMedia({ 
          video: { deviceId: { exact: device.deviceId } } 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }

        // 2. Load AI (Only if Pro)
        if (isPro) {
          await tf.ready();
          model = await cocoSsd.load();
          if (isMounted) setModelLoading(false);
          
          // 3. Start Inference Loop
          detectFrame();
        } else {
          if (isMounted) setModelLoading(false);
        }
      } catch (err) {
        console.error("Error accessing camera", err);
        if (isMounted) setError("Unable to access camera feed");
      }
    }
    
    async function detectFrame() {
      if (!isMounted || !videoRef.current || !canvasRef.current || !model) return;
      
      const video = videoRef.current;
      if (video.readyState === 4) {
        const predictions = await model.detect(video);
        
        const ctx = canvasRef.current.getContext("2d");
        if (ctx) {
          canvasRef.current.width = video.videoWidth;
          canvasRef.current.height = video.videoHeight;
          ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
          
          predictions.forEach(pred => {
            const now = Date.now();
            const lastSeen = lastLoggedTimes.current.get(pred.class) || 0;
            
            // Log new object if we haven't logged it in the last 10 seconds
            if (now - lastSeen > 10000) {
              setEvents(prev => [{
                id: Math.random().toString(),
                name: pred.class,
                status: getSafetyStatus(pred.class),
                time: new Date().toLocaleTimeString([], { hour12: false })
              }, ...prev].slice(0, 15)); // Keep last 15 events
              
              lastLoggedTimes.current.set(pred.class, now);
            }

            // Draw Bounding Box
            const [x, y, width, height] = pred.bbox;
            const status = getSafetyStatus(pred.class);
            
            let color = "#22c55e"; // safe (green)
            if (status === "warning") color = "#eab308"; // warning (yellow)
            if (status === "attention") color = "#3b82f6"; // attention (blue)
            if (status === "danger") color = "#ef4444"; // danger (red)
            
            ctx.strokeStyle = color;
            ctx.lineWidth = 3;
            ctx.strokeRect(x, y, width, height);
            
            ctx.fillStyle = color;
            ctx.fillRect(x, y - 24, width, 24);
            ctx.fillStyle = "#fff";
            ctx.font = "bold 14px sans-serif";
            ctx.fillText(`${pred.class.toUpperCase()} (${Math.round(pred.score * 100)}%)`, x + 4, y - 6);
          });
        }
      }
      
      if (isMounted) {
        animationId = requestAnimationFrame(detectFrame);
      }
    }

    startStreamAndAI();
    
    return () => {
      isMounted = false;
      if (animationId) cancelAnimationFrame(animationId);
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [device.deviceId]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Video Feed */}
      <div 
        ref={containerRef}
        className="md:col-span-2 rounded-lg overflow-hidden border border-border bg-[#0A0A0A] aspect-video relative group flex flex-col shadow-lg"
      >
        <div className="flex-1 relative flex items-center justify-center bg-black overflow-hidden">
          {error ? (
            <div className="text-red-500 text-xs font-mono text-center p-4">{error}</div>
          ) : (
            <>
              <video 
                ref={videoRef}
                autoPlay 
                playsInline 
                muted 
                className="absolute inset-0 w-full h-full object-cover"
              />
              {isPro && (
                <canvas 
                  ref={canvasRef}
                  className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                />
              )}
            </>
          )}
          
          {/* Overlay Badges */}
          <div className="absolute top-4 left-4 flex items-center gap-2 z-10">
            <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.8)]"></span>
            <span className="text-xs text-white font-mono font-bold drop-shadow-md bg-black/60 px-2 py-0.5 rounded uppercase tracking-widest">Live</span>
          </div>

          {modelLoading && !error && (
            <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center backdrop-blur-sm z-20">
              <RefreshCw className="animate-spin text-primary mb-2" size={24} />
              <div className="text-xs font-mono text-white tracking-widest uppercase">Initializing Smart Hallway AI...</div>
            </div>
          )}

          {/* Fullscreen Toggle Button */}
          <button 
            onClick={toggleFullscreen}
            className="absolute top-4 right-4 bg-black/50 hover:bg-black/80 text-white p-2 rounded-lg transition opacity-0 group-hover:opacity-100 z-10"
          >
            {isFullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
          </button>
        </div>
        
        {/* Footer / Controls (Hidden in fullscreen) */}
        {!isFullscreen && (
          <div className="bg-card border-t border-border px-4 py-3 flex justify-between items-center z-10">
            <div className="truncate pr-2">
              <div className="text-sm font-bold text-foreground truncate">{device.label || `Camera (${device.deviceId.slice(0,4)})`}</div>
              {isPro ? (
                <div className="text-[10px] text-muted-foreground uppercase tracking-widest mt-0.5 font-mono">TensorFlow.js Edge Detection Active</div>
              ) : (
                <div className="text-[10px] text-muted-foreground uppercase tracking-widest mt-0.5 font-mono">Standard Viewer</div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Live Event Log / Pro Upsell */}
      <div className="md:col-span-1 bg-card border border-border rounded-lg flex flex-col shadow-sm max-h-[500px]">
        {isPro ? (
          <>
            <div className="p-4 border-b border-border flex justify-between items-center bg-muted/30">
              <h3 className="font-bold text-sm tracking-widest uppercase text-foreground flex items-center gap-2">
                <Activity size={16} className="text-primary" />
                Event Log
              </h3>
              <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded font-mono font-bold">LIVE</span>
            </div>
            
            <div className="flex-1 overflow-y-auto p-2 space-y-2">
              {events.length === 0 ? (
                <div className="h-full flex items-center justify-center text-muted-foreground text-xs font-mono text-center px-4 opacity-50">
                  Monitoring hallway. Waiting for objects...
                </div>
              ) : (
                events.map(event => (
                  <div key={event.id} className="bg-background border border-border rounded p-3 flex justify-between items-center animate-in slide-in-from-left-2 duration-300">
                    <div>
                      <div className="text-xs font-bold text-foreground uppercase tracking-wider">{event.name}</div>
                      <div className="text-[10px] text-muted-foreground font-mono mt-1">{event.time}</div>
                    </div>
                    {event.status === "safe" && <span className="bg-green-500/10 text-green-500 border border-green-500/20 text-[10px] font-bold px-2 py-1 rounded uppercase">Safe</span>}
                    {event.status === "warning" && <span className="bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 text-[10px] font-bold px-2 py-1 rounded flex items-center gap-1 uppercase"><AlertTriangle size={10} /> Warning</span>}
                    {event.status === "danger" && <span className="bg-red-500/10 text-red-500 border border-red-500/20 text-[10px] font-bold px-2 py-1 rounded flex items-center gap-1 uppercase"><AlertTriangle size={10} /> Danger</span>}
                    {event.status === "attention" && <span className="bg-blue-500/10 text-blue-500 border border-blue-500/20 text-[10px] font-bold px-2 py-1 rounded uppercase">Attention</span>}
                  </div>
                ))
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center bg-muted/5">
            <Lock size={32} className="text-muted-foreground mb-4" />
            <h3 className="font-bold text-lg mb-2 text-foreground">Smart Hallway AI</h3>
            <p className="text-sm text-muted-foreground mb-6">
              Upgrade to Pro to unlock real-time object detection, safety alerts, and automated tracking on this camera feed.
            </p>
            <Link href="/checkout" className="px-5 py-2.5 bg-primary hover:bg-[#A8863F] text-white rounded-lg text-sm font-bold shadow-lg transition w-full">
              Upgrade to Pro
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function CameraTrackingPage() {
  const [currentTime, setCurrentTime] = useState("");
  const [isPro, setIsPro] = useState<boolean | null>(null);
  const [cameras, setCameras] = useState<MediaDeviceInfo[]>([]);
  const [loadingCams, setLoadingCams] = useState(false);
  const [camError, setCamError] = useState("");
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString([], { hour12: false }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    // Check plan but don't block access to cameras
    const plan = localStorage.getItem("sightguard_plan");
    setIsPro(plan === "pro");
    fetchCameras();
  }, []);

  const fetchCameras = async () => {
    setLoadingCams(true);
    setCamError("");
    try {
      // Request permission first to get hardware labels
      await navigator.mediaDevices.getUserMedia({ video: true });
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = devices.filter(d => d.kind === 'videoinput');
      setCameras(videoDevices);
    } catch (err) {
      console.error(err);
      setCamError("Camera permission denied or no devices found. Please allow camera access in your browser.");
    } finally {
      setLoadingCams(false);
    }
  };

  const handleCheckout = () => {
    router.push("/checkout");
  };

  if (isPro === null) return <div className="p-8 text-center text-muted-foreground animate-pulse font-mono tracking-widest text-sm">INITIALIZING SECURE CONNECTION...</div>;

  return (
    <div className="p-6 md:p-8 w-full max-w-[1600px] mx-auto animate-in fade-in duration-500 font-sans pb-24 md:pb-8">
      
      {/* Header */}
      <div className="flex justify-between items-end mb-6 border-b border-border pb-4">
        <div>
          <h1 className="text-3xl font-black text-foreground font-[family-name:var(--font-playfair)] tracking-tight flex items-center gap-3">
            Smart Hallway <ShieldCheck size={24} className="text-primary" />
          </h1>
          <p className="text-sm text-muted-foreground flex items-center gap-2 mt-1 font-mono tracking-widest">
            {isPro ? (
              <>
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.8)]"></span>
                PRO TIER: SMART AI CONNECTED
              </>
            ) : (
              <>
                <span className="w-2 h-2 rounded-full bg-gray-500"></span>
                FREE TIER: STANDARD VIEWER
              </>
            )}
          </p>
        </div>
        <div className="hidden md:flex items-center gap-4">
          <div className="bg-card border border-border rounded-lg px-4 py-2 text-sm flex items-center gap-2 text-foreground font-mono shadow-sm">
            <Clock size={16} className="text-primary" /> {currentTime || "00:00:00"}
          </div>
          <button 
            onClick={fetchCameras} 
            className="bg-card text-foreground hover:text-primary font-bold px-5 py-2 rounded-lg text-sm transition flex items-center gap-2 border border-border hover:border-primary shadow-sm"
          >
            <RefreshCw size={16} className={loadingCams ? "animate-spin" : ""} /> Refresh Hardware
          </button>
        </div>
      </div>

      {/* Main Live Wall */}
      <div className="mb-8">
        {camError && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-500 p-4 rounded-lg text-sm text-center font-bold mb-4">
            {camError}
          </div>
        )}

        {/* Empty State */}
        {cameras.length === 0 && !camError && !loadingCams && (
          <div className="border-2 border-dashed border-border bg-muted/10 rounded-xl h-64 flex flex-col items-center justify-center text-center p-6 mb-6">
            <Video size={48} className="text-muted-foreground mb-4 opacity-50" />
            <h3 className="text-lg font-bold text-foreground mb-2">0 Cameras Found</h3>
            <p className="text-sm text-muted-foreground max-w-sm mb-6">
              We couldn't detect any connected external cameras or webcams. Please ensure your device is plugged in and browser permissions are granted.
            </p>
            <button onClick={fetchCameras} className="px-6 py-2.5 bg-primary text-white rounded-lg text-sm font-bold flex items-center gap-2 shadow-lg hover:bg-opacity-90 transition">
              <RefreshCw size={16} /> Scan for Hardware
            </button>
          </div>
        )}

        {/* Camera Grid */}
        {cameras.length > 0 && (
          <div className="grid grid-cols-1 gap-8">
            {cameras.map((cam, i) => (
              <LiveCameraFeed key={cam.deviceId || i} device={cam} isPro={!!isPro} />
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
