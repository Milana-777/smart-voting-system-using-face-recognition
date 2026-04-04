"use client";

import React, { useRef, useState, useEffect } from "react";
import { Camera, RefreshCw, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface WebcamCaptureProps {
  onCapture: (imageUri: string) => void;
  buttonText?: string;
  isProcessing?: boolean;
}

export function WebcamCapture({ onCapture, buttonText = "Capture Face", isProcessing = false }: WebcamCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);

  const startWebcam = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: "user" 
        } 
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Error accessing webcam:", err);
    }
  };

  useEffect(() => {
    startWebcam();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext("2d");
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        
        // Mirror the image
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
    startWebcam();
  };

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      <div className="webcam-container shadow-2xl w-full relative">
        {!capturedImage ? (
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            className="webcam-video"
          />
        ) : (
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
      </div>

      <canvas ref={canvasRef} className="hidden" />

      <div className="flex gap-4 w-full">
        {!capturedImage ? (
          <Button 
            onClick={handleCapture} 
            className="w-full h-12 text-lg" 
            disabled={isProcessing || !stream}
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