"use client";

import React, { useRef, useState, useEffect } from "react";
import { Camera, RefreshCw, CheckCircle2, AlertCircle } from "lucide-react";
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
    let stream: MediaStream | null = null;

    const getCameraPermission = async () => {
      try {
        // Stop any existing tracks before starting a new one to prevent NotReadableError
        if (videoRef.current?.srcObject instanceof MediaStream) {
          videoRef.current.srcObject.getTracks().forEach(track => track.stop());
        }

        stream = await navigator.mediaDevices.getUserMedia({ 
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
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: error.name === 'NotReadableError' 
            ? 'Camera is already in use by another application.' 
            : 'Please enable camera permissions in your browser settings.',
        });
      }
    };

    getCameraPermission();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [toast]);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext("2d");
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        
        // Mirror the image for user-facing camera feel
        context.translate(canvasRef.current.width, 0);
        context.scale(-1, 1);
        
        context.drawImage(videoRef.current, 0, 0);
        const dataUri = canvasRef.current.toDataURL("image/jpeg", 0.85);
        setCapturedImage(dataUri);
        onCapture(dataUri);
      }
    }
  };

  const resetCapture = () => {
    setCapturedImage(null);
  };

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      <div className="webcam-container shadow-2xl w-full relative bg-slate-900 border border-slate-800 rounded-xl overflow-hidden aspect-video">
        {/* Always show video tag irrespective of hasCameraPermission check to prevent race condition */}
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          muted
          className={`webcam-video w-full h-full object-cover scale-x-[-1] ${capturedImage ? 'hidden' : 'block'}`}
        />
        
        {capturedImage && (
          <img 
            src={capturedImage} 
            alt="Captured face" 
            className="w-full h-full object-cover"
          />
        )}
        
        {isProcessing && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center text-white p-6 text-center z-20">
            <RefreshCw className="w-10 h-10 animate-spin mb-4 text-accent" />
            <p className="font-semibold text-lg">AI Verification...</p>
            <p className="text-sm opacity-80">Analyzing biometric data</p>
          </div>
        )}

        {hasCameraPermission === false && !capturedImage && (
          <div className="absolute inset-0 bg-slate-900 flex flex-col items-center justify-center p-6 text-center z-10">
            <Alert variant="destructive" className="max-w-xs border-none bg-transparent">
              <AlertCircle className="w-12 h-12 text-destructive mb-4 mx-auto" />
              <AlertTitle className="text-white text-lg font-bold">Camera Access Required</AlertTitle>
              <AlertDescription className="text-slate-400">
                Please allow camera access in your browser settings to use this feature.
              </AlertDescription>
            </Alert>
          </div>
        )}
      </div>

      <canvas ref={canvasRef} className="hidden" />

      <div className="flex gap-4 w-full">
        {!capturedImage ? (
          <Button 
            onClick={handleCapture} 
            className="w-full h-12 text-lg font-bold rounded-xl" 
            disabled={isProcessing || hasCameraPermission !== true}
          >
            <Camera className="mr-2" />
            {buttonText}
          </Button>
        ) : (
          <Button 
            variant="outline" 
            onClick={resetCapture} 
            className="w-full h-12 text-lg font-bold rounded-xl"
            disabled={isProcessing}
          >
            <RefreshCw className="mr-2" />
            Retake Photo
          </Button>
        )}
      </div>
      
      {!capturedImage && !isProcessing && hasCameraPermission === true && (
        <p className="text-xs text-muted-foreground flex items-center gap-1">
          <CheckCircle2 className="w-3 h-3 text-green-500" />
          Ensure face is clearly visible and well-lit.
        </p>
      )}
    </div>
  );
}
