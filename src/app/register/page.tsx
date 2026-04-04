"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useVotingStore } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";
import { ArrowRight, UserPlus, Phone, CreditCard } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { getUserByAadhaar } = useVotingStore();
  
  const [mounted, setMounted] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    aadhaar: ""
  });
  
  const [step, setStep] = useState(1);
  const [otp, setOtp] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const handleAadhaarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 12);
    setFormData({ ...formData, aadhaar: value });
  };

  const handleMobileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 10);
    setFormData({ ...formData, mobile: value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.aadhaar.length !== 12) {
      toast({ 
        title: "Invalid Aadhaar", 
        description: "Aadhaar number must be exactly 12 digits.", 
        variant: "destructive" 
      });
      return;
    }

    if (formData.mobile.length !== 10) {
      toast({ 
        title: "Invalid Mobile", 
        description: "Mobile number must be exactly 10 digits.", 
        variant: "destructive" 
      });
      return;
    }
    
    if (getUserByAadhaar(formData.aadhaar)) {
      toast({ 
        title: "Duplicate Entry", 
        description: "This Aadhaar number is already registered.", 
        variant: "destructive" 
      });
      return;
    }

    // Simulate sending OTP
    setStep(2);
    toast({ 
      title: "OTP Sent", 
      description: "Verification code sent to your mobile. Use 123456." 
    });
  };

  const handleVerifyOtp = () => {
    if (otp === "123456") {
      try {
        sessionStorage.setItem("pending_reg", JSON.stringify(formData));
        router.push("/register/face");
      } catch (error) {
        console.error("Storage error:", error);
        toast({ title: "Error", description: "Failed to save registration data.", variant: "destructive" });
      }
    } else {
      toast({ 
        title: "Invalid OTP", 
        description: "The OTP entered is incorrect. Please try again.", 
        variant: "destructive" 
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-md shadow-2xl rounded-[2rem] border-none">
          <CardHeader className="text-center pt-10">
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <UserPlus className="text-primary" size={32} />
            </div>
            <CardTitle className="text-3xl font-bold text-primary">Voter Registration</CardTitle>
            <CardDescription className="text-lg">
              {step === 1 ? "Provide your official identification details" : "Verify your mobile identity"}
            </CardDescription>
          </CardHeader>
          
          <CardContent className="pb-12 px-8">
            {step === 1 ? (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input 
                    id="name" 
                    placeholder="As per Aadhaar" 
                    className="h-12" 
                    required 
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="mobile">Mobile Number</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
                    <Input 
                      id="mobile" 
                      type="tel" 
                      placeholder="10-digit mobile" 
                      className="h-12 pl-10" 
                      required 
                      value={formData.mobile}
                      onChange={handleMobileChange}
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="aadhaar">Aadhaar Number</Label>
                  <div className="relative">
                    <CreditCard className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
                    <Input 
                      id="aadhaar" 
                      placeholder="12-digit number" 
                      className="h-12 pl-10" 
                      required 
                      value={formData.aadhaar}
                      onChange={handleAadhaarChange}
                    />
                  </div>
                </div>
                
                <Button type="submit" className="w-full h-12 text-lg font-semibold rounded-xl">
                  Send OTP
                  <ArrowRight className="ml-2" />
                </Button>
              </form>
            ) : (
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="otp">Enter 6-Digit OTP</Label>
                  <Input 
                    id="otp" 
                    placeholder="• • • • • •" 
                    className="h-14 text-center text-2xl tracking-[1em] font-bold" 
                    maxLength={6}
                    value={otp}
                    onChange={e => setOtp(e.target.value.replace(/\D/g, ""))}
                  />
                  <p className="text-sm text-center text-muted-foreground">OTP sent to +91 {formData.mobile}</p>
                </div>
                
                <Button onClick={handleVerifyOtp} className="w-full h-12 text-lg font-semibold rounded-xl">
                  Verify & Continue
                  <ArrowRight className="ml-2" />
                </Button>
                <Button variant="ghost" onClick={() => setStep(1)} className="w-full">
                  Change Details
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
