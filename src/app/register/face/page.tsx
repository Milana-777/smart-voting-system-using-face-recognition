"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { WebcamCapture } from "@/components/webcam-capture";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { secureFaceEnrollment } from "@/ai/flows/secure-face-enrollment";
import { useVotingStore } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";
import { ShieldCheck, ArrowLeft, CheckCircle2, AlertTriangle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function FaceEnrollmentPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { users, addUser, updateUserFace } = useVotingStore();
  const [userData, setUserData] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [enrollmentComplete, setEnrollmentComplete] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem("pending_reg");
    if (!stored) {
      router.push("/register");
    } else {
      setUserData(JSON.parse(stored));
    }
  }, [router]);

  const handleCapture = async (imageUri: string) => {
    if (!userData) return;
    
    setErrorMsg(null);
    setIsProcessing(true);
    
    try {
      // Get all existing encodings to check for duplicates
      const existingEncodings = users
        .map(u => u.faceEncoding)
        .filter((e): e is string => !!e);

      const result = await secureFaceEnrollment({
        aadhaarNumber: userData.aadhaar,
        faceImageDataUri: imageUri,
        existingEncodings
      });

      if (result.enrollmentStatus === "success" && result.isLive && !result.isDuplicate) {
        addUser({
          name: userData.name,
          mobile: userData.mobile,
          aadhaar: userData.aadhaar
        });
        
        if (result.faceEncodingDescription) {
          updateUserFace(userData.aadhaar, result.faceEncodingDescription);
        }
        
        setEnrollmentComplete(true);
        toast({ title: "Enrollment Successful", description: "Your biometric profile has been created." });
        sessionStorage.removeItem("pending_reg");
      } else {
        const msg = result.isDuplicate 
          ? "Duplicate face detected. One person cannot register multiple times." 
          : result.message || "Liveness check failed.";
        
        setErrorMsg(msg);
        toast({ 
          title: "Registration Denied", 
          description: msg,
          variant: "destructive" 
        });
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg("An unexpected system error occurred.");
      toast({ title: "Error", description: "Biometric processing failed.", variant: "destructive" });
    } finally {
      setIsProcessing(false);
    }
  };

  if (!userData) return null;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <div className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-lg shadow-2xl rounded-[2rem] border-none overflow-hidden bg-white">
          {!enrollmentComplete ? (
            <>
              <CardHeader className="text-center pt-10">
                <div className="w-16 h-16 bg-accent/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <ShieldCheck className="text-accent" size={32} />
                </div>
                <CardTitle className="text-3xl font-bold text-primary">Identity Enrollment</CardTitle>
                <CardDescription className="text-lg">
                  Capture your face to finalize secure registration
                </CardDescription>
              </CardHeader>
              <CardContent className="pb-12 px-8 space-y-6">
                {errorMsg && (
                  <Alert variant="destructive" className="rounded-2xl border-none bg-red-50 text-red-700">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Enrollment Issue</AlertTitle>
                    <AlertDescription>{errorMsg}</AlertDescription>
                  </Alert>
                )}

                <WebcamCapture onCapture={handleCapture} isProcessing={isProcessing} />
                
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <p className="text-xs text-slate-500 text-center leading-relaxed">
                    <b>Privacy Notice:</b> Our AI generates a unique textual signature of your facial features. We do not store your raw photos. Each person is limited to one registration.
                  </p>
                </div>

                <Button 
                  variant="ghost" 
                  onClick={() => router.push("/register")} 
                  className="w-full rounded-xl"
                  disabled={isProcessing}
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Edit Personal Details
                </Button>
              </CardContent>
            </>
          ) : (
            <div className="p-12 text-center space-y-8">
              <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto text-green-600">
                <CheckCircle2 size={64} />
              </div>
              <div className="space-y-4">
                <h2 className="text-4xl font-extrabold text-primary">All Set!</h2>
                <p className="text-xl text-muted-foreground max-w-sm mx-auto">
                  <b>{userData.name}</b>, your biometric voter profile is now securely active.
                </p>
              </div>
              <div className="flex flex-col gap-3">
                <Button onClick={() => router.push("/login")} size="lg" className="h-14 text-lg font-bold rounded-2xl shadow-xl shadow-primary/20">
                  Enter Voting Booth
                </Button>
                <Button variant="outline" onClick={() => router.push("/")} className="rounded-2xl h-14">
                  Back to Home
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
