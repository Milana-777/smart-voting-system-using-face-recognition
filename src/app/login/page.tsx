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
import { ArrowRight, Fingerprint, CreditCard, Lock } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { getUserByAadhaar } = useVotingStore();
  const [aadhaar, setAadhaar] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    const user = getUserByAadhaar(aadhaar);
    if (!user) {
      toast({ 
        title: "Account Not Found", 
        description: "This Aadhaar number is not registered in our system.", 
        variant: "destructive" 
      });
      return;
    }

    if (user.hasVoted) {
      toast({ 
        title: "Already Voted", 
        description: "Our records show that a vote has already been cast for this account.", 
        variant: "destructive" 
      });
      return;
    }

    // Proceed to biometric verification
    sessionStorage.setItem("auth_aadhaar", aadhaar);
    router.push("/login/biometric");
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-md shadow-2xl rounded-[2rem] border-none">
          <CardHeader className="text-center pt-10">
            <div className="w-16 h-16 bg-accent/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Lock className="text-accent" size={32} />
            </div>
            <CardTitle className="text-3xl font-bold text-primary">Voter Login</CardTitle>
            <CardDescription className="text-lg">
              Enter your Aadhaar to begin secure biometric authentication
            </CardDescription>
          </CardHeader>
          
          <CardContent className="pb-12 px-8">
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="aadhaar">Aadhaar Number</Label>
                <div className="relative">
                  <CreditCard className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
                  <Input 
                    id="aadhaar" 
                    placeholder="12-digit number" 
                    className="h-12 pl-10" 
                    maxLength={12}
                    required 
                    value={aadhaar}
                    onChange={e => setAadhaar(e.target.value.replace(/\D/g, "").slice(0, 12))}
                  />
                </div>
              </div>
              
              <Button type="submit" className="w-full h-12 text-lg font-semibold rounded-xl">
                Identify Myself
                <Fingerprint className="ml-2" />
              </Button>
              
              <div className="text-center">
                <p className="text-sm text-muted-foreground">
                  Not registered? <a href="/register" className="text-accent font-semibold hover:underline">Register Now</a>
                </p>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
