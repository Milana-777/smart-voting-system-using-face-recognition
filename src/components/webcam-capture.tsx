
"use client";

import React, { useRef, useState, useEffect } from "react";
import { Camera, RefreshCw, ShieldCheck, AlertCircle } from "lucide-react";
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
  const { toast } = useToast();

  useEffect(() => {
    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { 
            facingMode: "user",
            width: { ideal: 1280 },
            height: { ideal: 720 }
          } 
        });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error: any) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        
        let errorMessage = 'Please enable camera permissions in your browser settings to use this app.';
        if (error.name === 'NotReadableError' || error.name === 'TrackStartError') {
          errorMessage = 'Your camera is already in use by another application. Please close other apps and try again.';
        }

        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: errorMessage,
        });
      }
    };

    getCameraPermission();

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [toast]);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext("2d");
      if (context) {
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
        {/* Always show <video> tag irrespective of hasCameraPermission check to prevent race condition */}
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
            <h3 className="font-black text-2xl tracking-tighter uppercase">Authenticating</h3>
            <p className="text-sm opacity-90 font-bold uppercase tracking-widest mt-1">Verifying Biometrics...</p>
          </div>
        )}

        {hasCameraPermission === false && (
          <div className="absolute inset-0 bg-slate-950/90 flex flex-col items-center justify-center p-8 text-center z-10">
            <AlertCircle className="w-12 h-12 text-destructive mb-4" />
            <h3 className="text-white font-bold text-xl mb-2">ACCESS BLOCKED</h3>
            <p className="text-slate-400 text-sm max-w-xs">
              Camera access is required for biometric authentication. Please check your browser's permission settings.
            </p>
          </div>
        )}
      </div>

      <canvas ref={canvasRef} className="hidden" />

      {hasCameraPermission === false && (
        <Alert variant="destructive" className="rounded-2xl border-none bg-red-50 text-red-800">
          <AlertTitle className="font-bold">Camera Access Required</AlertTitle>
          <AlertDescription>
            Please allow camera access in your browser settings and refresh the page to continue.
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
