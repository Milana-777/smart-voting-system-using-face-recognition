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
  const streamRef = useRef<MediaStream | null>(null);
  
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [errorType, setErrorType] = useState<string | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const { toast } = useToast();

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const getCameraPermission = async () => {
    try {
      // Always stop existing stream before requesting a new one
      stopStream();
      setErrorType(null);

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          // Relaxing constraints to improve compatibility across devices
          facingMode: "user" 
        }
      });
      
      streamRef.current = stream;
      setHasCameraPermission(true);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (error: any) {
      console.error('Error accessing camera:', error);
      setHasCameraPermission(false);
      
      let message = "Could not access camera.";
      if (error.name === 'NotReadableError' || error.name === 'TrackStartError') {
        setErrorType('in-use');
        message = "Camera is already in use by another application or tab.";
      } else if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
        setErrorType('denied');
        message = "Camera permission was denied.";
      } else {
        setErrorType('unknown');
      }

      toast({
        variant: 'destructive',
        title: 'Camera Error',
        description: message,
      });
    }
  };

  useEffect(() => {
    getCameraPermission();
    
    return () => {
      stopStream();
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
      <div className="webcam-container shadow-2xl w-full relative bg-slate-900 border border-slate-800">
        {/* Video tag stays in DOM to avoid race conditions but is hidden when showing capture */}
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
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center text-white p-6 text-center z-10">
            <RefreshCw className="w-10 h-10 animate-spin mb-4 text-accent" />
            <p className="font-semibold text-lg">AI Verification...</p>
            <p className="text-sm opacity-80">Analyzing biometric data</p>
          </div>
        )}

        {(hasCameraPermission === false || errorType) && !capturedImage && (
          <div className="absolute inset-0 bg-slate-900 flex flex-col items-center justify-center p-6 text-center">
            <AlertCircle className="w-12 h-12 text-destructive mb-4" />
            <h3 className="text-white font-bold mb-2">Camera Access Issue</h3>
            <p className="text-slate-400 text-sm mb-6 max-w-xs">
              {errorType === 'in-use' 
                ? "The camera is currently being used by another application. Please close other tabs or apps using the camera and try again."
                : "Camera access is required for biometric authentication. Please check your browser permissions."}
            </p>
            <Button variant="secondary" onClick={getCameraPermission}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Retry Connection
            </Button>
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
