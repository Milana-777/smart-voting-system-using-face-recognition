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
import { ShieldCheck, ArrowLeft, CheckCircle2 } from "lucide-react";

export default function FaceEnrollmentPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { addUser, updateUserFace } = useVotingStore();
  const [userData, setUserData] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [enrollmentComplete, setEnrollmentComplete] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem("pending_reg");
    if (!stored) {
      router.push("/register");
    } else {
      setUserData(JSON.parse(stored));
    }
  }, []);

  const handleCapture = async (imageUri: string) => {
    if (!userData) return;
    
    setIsProcessing(true);
    try {
      const result = await secureFaceEnrollment({
        aadhaarNumber: userData.aadhaar,
        faceImageDataUri: imageUri
      });

      if (result.enrollmentStatus === "success" && result.isLive) {
        // Finalize registration in store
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
        toast({ 
          title: "Enrollment Failed", 
          description: result.message || "Liveness check failed. Please try again in better lighting.",
          variant: "destructive" 
        });
      }
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "An unexpected error occurred during biometric processing.", variant: "destructive" });
    } finally {
      setIsProcessing(false);
    }
  };

  if (!userData) return null;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-lg shadow-2xl rounded-[2rem] border-none overflow-hidden">
          {!enrollmentComplete ? (
            <>
              <CardHeader className="text-center pt-10">
                <div className="w-16 h-16 bg-accent/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <ShieldCheck className="text-accent" size={32} />
                </div>
                <CardTitle className="text-3xl font-bold text-primary">Biometric Enrollment</CardTitle>
                <CardDescription className="text-lg">
                  Final step: Capture your face for identity verification
                </CardDescription>
              </CardHeader>
              <CardContent className="pb-12 px-8">
                <WebcamCapture onCapture={handleCapture} isProcessing={isProcessing} />
                <p className="mt-6 text-sm text-muted-foreground text-center">
                  By proceeding, you agree to store your biometric data securely for voting purposes only.
                </p>
                <Button 
                  variant="ghost" 
                  onClick={() => router.push("/register")} 
                  className="w-full mt-4"
                  disabled={isProcessing}
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Details
                </Button>
              </CardContent>
            </>
          ) : (
            <div className="p-12 text-center space-y-8">
              <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto text-green-600">
                <CheckCircle2 size={64} />
              </div>
              <div className="space-y-4">
                <h2 className="text-4xl font-extrabold text-primary">Registration Complete!</h2>
                <p className="text-xl text-muted-foreground max-w-sm mx-auto">
                  Welcome, <b>{userData.name}</b>. Your voter profile is now active and ready for the upcoming elections.
                </p>
              </div>
              <div className="flex flex-col gap-3">
                <Button onClick={() => router.push("/login")} size="lg" className="h-14 text-lg font-bold">
                  Go to Voting Booth
                </Button>
                <Button variant="outline" onClick={() => router.push("/")}>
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