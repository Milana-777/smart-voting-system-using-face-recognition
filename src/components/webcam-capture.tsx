"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import { Camera, RefreshCw, ShieldCheck, AlertCircle, Video } from "lucide-react";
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
  const streamRef = useRef<MediaStream | null>(null);
  
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [errorType, setErrorType] = useState<string | null>(null);
  const { toast } = useToast();

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => {
        track.stop();
        track.enabled = false;
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const startCamera = useCallback(async () => {
    stopCamera();
    setErrorType(null);
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: "user",
          width: { ideal: 1280 },
          height: { ideal: 720 }
        } 
      });
      
      streamRef.current = stream;
      setHasCameraPermission(true);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        // Important: Wait for metadata to load to ensure dimensions are correct
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play().catch(console.error);
        };
      }
    } catch (error: any) {
      console.error('Error accessing camera:', error);
      setHasCameraPermission(false);
      
      let message = 'Please enable camera permissions.';
      if (error.name === 'NotReadableError' || error.name === 'TrackStartError') {
        setErrorType('BUSY');
        message = 'Your camera is already in use by another app. Please close other apps and try again.';
      } else if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
        setErrorType('DENIED');
        message = 'Camera permission was denied.';
      }

      toast({
        variant: 'destructive',
        title: 'Camera Access Error',
        description: message,
      });
    }
  }, [stopCamera, toast]);

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, [startCamera, stopCamera]);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext("2d");
      if (context) {
        const width = videoRef.current.videoWidth || 640;
        const height = videoRef.current.videoHeight || 480;
        
        canvasRef.current.width = width;
        canvasRef.current.height = height;
        
        // Mirror the drawing to match the natural video preview
        context.translate(width, 0);
        context.scale(-1, 1);
        
        context.drawImage(videoRef.current, 0, 0, width, height);
        const dataUri = canvasRef.current.toDataURL("image/jpeg", 0.9);
        setCapturedImage(dataUri);
        onCapture(dataUri);
      }
    }
  };

  const resetCapture = () => {
    setCapturedImage(null);
    startCamera();
  };

  return (
    <div className="flex flex-col items-center gap-6 w-full">
      <div className="relative w-full aspect-video bg-slate-950 rounded-[2.5rem] overflow-hidden shadow-2xl border-4 border-white/10 ring-1 ring-black/5">
        {/* video element is always present to prevent hydration/race issues */}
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
            <h3 className="font-black text-2xl tracking-tighter uppercase">Verifying</h3>
            <p className="text-sm opacity-90 font-bold uppercase tracking-widest mt-1">AI Liveness Check...</p>
          </div>
        )}

        {hasCameraPermission === false && (
          <div className="absolute inset-0 bg-slate-950/95 flex flex-col items-center justify-center p-8 text-center z-10">
            <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mb-6">
              <AlertCircle className="w-10 h-10 text-red-500" />
            </div>
            <h3 className="text-white font-black text-2xl mb-2 uppercase tracking-tight">Access Locked</h3>
            <p className="text-slate-400 text-sm max-w-xs mb-8">
              {errorType === 'BUSY' 
                ? 'Your camera is busy in another application. Please close other tabs and try again.'
                : 'Camera access is required for secure authentication. Check your browser settings.'}
            </p>
            <Button onClick={startCamera} variant="secondary" className="rounded-xl px-8">
              <RefreshCw className="mr-2 h-4 w-4" />
              Try Enabling Camera
            </Button>
          </div>
        )}
      </div>

      <canvas ref={canvasRef} className="hidden" />

      {hasCameraPermission === false && (
        <Alert variant="destructive" className="rounded-2xl border-none bg-red-50 text-red-800 animate-in slide-in-from-bottom-2">
          <AlertTitle className="font-bold flex items-center gap-2">
            <Video size={16} /> Camera Access Required
          </AlertTitle>
          <AlertDescription>
            {errorType === 'BUSY' 
              ? 'Could not start video source. Ensure no other applications are using the camera.' 
              : 'Please allow camera access in your browser settings to continue.'}
          </AlertDescription>
        </Alert>
      )}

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
      </div>
    </div>
  );
}
