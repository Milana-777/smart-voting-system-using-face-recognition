"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import { Camera, RefreshCw, CheckCircle2, AlertCircle, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface WebcamCaptureProps {
  onCapture: (imageUri: string) => void;
  buttonText?: string;
  isProcessing?: boolean;
}

export function WebcamCapture({ onCapture, buttonText = "Capture Face", isProcessing = false }: WebcamCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const { toast } = useToast();

  const startCamera = useCallback(async () => {
    try {
      // Clean up any existing stream before starting a new one
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }

      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: "user",
          width: { ideal: 1280 },
          height: { ideal: 720 }
        } 
      });
      
      setStream(mediaStream);
      setHasCameraPermission(true);

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (error: any) {
      console.error('Error accessing camera:', error);
      setHasCameraPermission(false);
      
      let errorMsg = 'Camera permission denied. Please allow access in your browser settings.';
      if (error.name === 'NotReadableError' || error.name === 'TrackStartError') {
        errorMsg = 'Your camera is already in use by another app or browser tab. Please close it and try again.';
      }
        
      toast({
        variant: 'destructive',
        title: 'Camera Access Issue',
        description: errorMsg,
      });
    }
  }, [stream, toast]);

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
    // Only run on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext("2d");
      if (context) {
        // Use video dimensions for high resolution
        canvasRef.current.width = videoRef.current.videoWidth || 640;
        canvasRef.current.height = videoRef.current.videoHeight || 480;
        
        // Mirror the drawing to match the natural video preview
        context.translate(canvasRef.current.width, 0);
        context.scale(-1, 1);
        
        context.drawImage(videoRef.current, 0, 0, canvasRef.current.width, canvasRef.current.height);
        const dataUri = canvasRef.current.toDataURL("image/jpeg", 0.9);
        setCapturedImage(dataUri);
        onCapture(dataUri);
      }
    }
  };

  const resetCapture = () => {
    setCapturedImage(null);
  };

  return (
    <div className="flex flex-col items-center gap-6 w-full">
      <div className="relative w-full aspect-video bg-slate-950 rounded-[2.5rem] overflow-hidden shadow-2xl border-4 border-white/10 ring-1 ring-black/5">
        {/* The video tag is always rendered to avoid race conditions with React's DOM reconciliation */}
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          muted
          className={`w-full h-full object-cover scale-x-[-1] transition-opacity duration-300 ${capturedImage ? 'opacity-0' : 'opacity-100'}`}
        />
        
        {capturedImage && (
          <img 
            src={capturedImage} 
            alt="Captured face" 
            className="absolute inset-0 w-full h-full object-cover animate-in fade-in duration-300"
          />
        )}
        
        {isProcessing && (
          <div className="absolute inset-0 bg-primary/30 backdrop-blur-xl flex flex-col items-center justify-center text-white z-20">
            <div className="relative mb-6">
              <RefreshCw className="w-16 h-16 animate-spin text-white" />
              <ShieldCheck className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-7 h-7" />
            </div>
            <h3 className="font-black text-2xl tracking-tighter">AUTHENTICATING</h3>
            <p className="text-sm opacity-90 font-bold uppercase tracking-widest mt-1">Biometric Verification in progress...</p>
          </div>
        )}

        {hasCameraPermission === false && !capturedImage && (
          <div className="absolute inset-0 bg-slate-950/95 flex flex-col items-center justify-center p-8 text-center z-10 animate-in fade-in zoom-in duration-500">
            <div className="w-24 h-24 bg-destructive/10 rounded-full flex items-center justify-center mb-6">
              <AlertCircle className="w-12 h-12 text-destructive" />
            </div>
            <h3 className="text-white text-3xl font-black mb-4">ACCESS BLOCKED</h3>
            <p className="text-slate-400 max-w-xs mb-8 font-medium">
              We need camera access for secure authentication. Please check your browser's permission settings.
            </p>
            <Button 
              onClick={startCamera} 
              variant="outline" 
              className="text-white border-white/20 hover:bg-white/10 rounded-2xl px-12 h-14 font-black text-lg"
            >
              Try Enabling Camera
            </Button>
          </div>
        )}

        {/* Guideline Grid */}
        {!capturedImage && hasCameraPermission && !isProcessing && (
          <div className="absolute inset-0 border-[30px] border-black/20 pointer-events-none transition-opacity duration-500">
            <div className="w-full h-full border-2 border-white/10 rounded-3xl border-dashed flex items-center justify-center">
               <div className="w-48 h-64 border-2 border-white/30 rounded-[3rem]" />
            </div>
          </div>
        )}
      </div>

      <canvas ref={canvasRef} className="hidden" />

      <div className="w-full flex flex-col gap-4">
        {!capturedImage ? (
          <Button 
            onClick={handleCapture} 
            className="w-full h-16 text-2xl font-black rounded-2xl shadow-2xl shadow-primary/30 hover:scale-[1.02] transition-transform" 
            disabled={isProcessing || hasCameraPermission !== true}
          >
            <Camera className="mr-3 w-6 h-6" />
            {buttonText}
          </Button>
        ) : (
          <Button 
            variant="outline" 
            onClick={resetCapture} 
            className="w-full h-16 text-xl font-bold rounded-2xl bg-white border-2 border-slate-200 hover:bg-slate-50 transition-colors"
            disabled={isProcessing}
          >
            <RefreshCw className="mr-3 w-5 h-5" />
            Retake Identity Photo
          </Button>
        )}
        
        {hasCameraPermission === true && !capturedImage && !isProcessing && (
          <div className="flex items-center justify-center gap-2 text-emerald-600 font-black text-xs uppercase tracking-[0.2em] py-2 animate-pulse">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            Secure Session Verified
          </div>
        )}
      </div>
    </div>
  );
}
