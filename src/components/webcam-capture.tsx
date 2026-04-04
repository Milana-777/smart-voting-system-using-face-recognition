"use client";

import React, { useRef, useState, useEffect } from "react";
import { Camera, RefreshCw, CheckCircle2 } from "lucide-react";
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

  const getCameraPermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: "user" 
        }
      });
      setHasCameraPermission(true);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      setHasCameraPermission(false);
      toast({
        variant: 'destructive',
        title: 'Camera Access Denied',
        description: 'Please enable camera permissions in your browser settings to use this app.',
      });
    }
  };

  useEffect(() => {
    getCameraPermission();
    
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
        tracks.forEach(track => track.stop());
      }
    };
  }, []);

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
        const dataUri = canvasRef.current.toDataURL("image/jpeg");
        setCapturedImage(dataUri);
        onCapture(dataUri);
      }
    }
  };

  const resetCapture = () => {
    setCapturedImage(null);
    getCameraPermission();
  };

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      <div className="webcam-container shadow-2xl w-full relative">
        {/* Always show video tag to prevent race conditions during mount */}
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          muted
          className={`webcam-video ${capturedImage ? 'hidden' : 'block'}`}
        />
        
        {capturedImage && (
          <img 
            src={capturedImage} 
            alt="Captured face" 
            className="w-full h-full object-cover"
          />
        )}
        
        {isProcessing && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center text-white p-6 text-center">
            <RefreshCw className="w-10 h-10 animate-spin mb-4 text-accent" />
            <p className="font-semibold text-lg">AI Verification in Progress...</p>
            <p className="text-sm opacity-80">Performing liveness check and biometric encoding</p>
          </div>
        )}

        {hasCameraPermission === false && (
          <div className="absolute inset-0 bg-slate-900 flex items-center justify-center p-6">
            <Alert variant="destructive">
              <AlertTitle>Camera Access Required</AlertTitle>
              <AlertDescription>
                Please allow camera access to proceed with biometric enrollment.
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
            className="w-full h-12 text-lg" 
            disabled={isProcessing || hasCameraPermission !== true}
          >
            <Camera className="mr-2" />
            {buttonText}
          </Button>
        ) : (
          <Button 
            variant="outline" 
            onClick={resetCapture} 
            className="w-full h-12 text-lg"
            disabled={isProcessing}
          >
            <RefreshCw className="mr-2" />
            Retake Photo
          </Button>
        )}
      </div>
      
      {!capturedImage && !isProcessing && (
        <p className="text-xs text-muted-foreground flex items-center gap-1">
          <CheckCircle2 className="w-3 h-3 text-green-500" />
          Ensure your face is clearly visible in a well-lit environment.
        </p>
      )}
    </div>
  );
}
