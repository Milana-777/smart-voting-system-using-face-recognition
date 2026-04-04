"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useVotingStore } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";
import { ShieldAlert, CheckCircle2, ChevronRight, Info } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const PARTIES = [
  { id: "TDP", name: "Telugu Desam Party", color: "bg-yellow-400", symbol: "🚲" },
  { id: "YSRCP", name: "Yuvajana Sramika Rythu Congress Party", color: "bg-blue-600", symbol: "🏠" },
  { id: "BJP", name: "Bharatiya Janata Party", color: "bg-orange-500", symbol: "🪷" },
  { id: "Congress", name: "Indian National Congress", color: "bg-green-600", symbol: "✋" },
  { id: "NOTA", name: "None Of The Above", color: "bg-gray-400", symbol: "❌" }
];

export default function VotePage() {
  const router = useRouter();
  const { toast } = useToast();
  const { getUserByAadhaar, castVote, markAsVoted } = useVotingStore();
  
  const [mounted, setMounted] = useState(false);
  const [voter, setVoter] = useState<any>(null);
  const [selectedParty, setSelectedParty] = useState<string | null>(null);
  const [isCasting, setIsCasting] = useState(false);
  const [hasVotedNow, setHasVotedNow] = useState(false);

  useEffect(() => {
    setMounted(true);
    const aadhaar = sessionStorage.getItem("current_voter_id");
    if (!aadhaar) {
      router.push("/login");
      return;
    }
    const user = getUserByAadhaar(aadhaar);
    if (!user || user.hasVoted) {
      router.push("/login");
      return;
    }
    setVoter(user);
  }, [getUserByAadhaar, router]);

  if (!mounted || !voter) return null;

  const handleCastVote = () => {
    if (!selectedParty || !voter) return;
    
    setIsCasting(true);
    // Simulate encryption and recording delay
    setTimeout(() => {
      castVote(voter.id, selectedParty);
      markAsVoted(voter.aadhaar);
      setIsCasting(false);
      setHasVotedNow(true);
      sessionStorage.removeItem("current_voter_id");
      toast({ title: "Vote Cast Successfully", description: "Your ballot has been securely recorded." });
    }, 2000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-12">
        {!hasVotedNow ? (
          <div className="space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
              <div className="space-y-1">
                <h1 className="text-4xl font-extrabold text-primary">Electronic Ballot Box</h1>
                <p className="text-lg text-muted-foreground">Voter Identity Verified: <span className="font-semibold text-primary">{voter.name}</span></p>
              </div>
              <div className="bg-white px-4 py-2 rounded-full border shadow-sm flex items-center gap-2 text-sm">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                Secure Session Active
              </div>
            </div>

            <Alert className="bg-blue-50 border-blue-200">
              <Info className="h-4 w-4 text-blue-600" />
              <AlertTitle className="text-blue-800">Instructions</AlertTitle>
              <AlertDescription className="text-blue-700">
                Select your preferred party from the list below. You can only cast one vote. Once submitted, your choice cannot be changed.
              </AlertDescription>
            </Alert>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {PARTIES.map((party) => (
                <button
                  key={party.id}
                  onClick={() => setSelectedParty(party.id)}
                  className={`
                    group relative p-6 rounded-[2rem] border-2 transition-all text-left
                    ${selectedParty === party.id 
                      ? 'border-accent bg-accent/5 shadow-xl scale-[1.02]' 
                      : 'border-white bg-white hover:border-accent/20 hover:shadow-lg'
                    }
                  `}
                >
                  <div className={`w-14 h-14 ${party.color} rounded-2xl flex items-center justify-center text-3xl mb-4 shadow-sm`}>
                    {party.symbol}
                  </div>
                  <h3 className="text-xl font-bold text-primary mb-1">{party.name}</h3>
                  <p className="text-sm text-muted-foreground font-medium">{party.id}</p>
                  
                  {selectedParty === party.id && (
                    <div className="absolute top-6 right-6 text-accent">
                      <CheckCircle2 size={24} />
                    </div>
                  )}
                </button>
              ))}
            </div>

            <div className="sticky bottom-8 bg-white/80 backdrop-blur border p-6 rounded-[2.5rem] shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-red-100 rounded-2xl flex items-center justify-center text-red-600">
                  <ShieldAlert size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-primary">One Vote Protocol</h4>
                  <p className="text-sm text-muted-foreground">Your vote is anonymous and final.</p>
                </div>
              </div>
              
              <Button 
                size="lg" 
                className="w-full sm:w-auto px-12 h-16 text-xl font-extrabold rounded-2xl shadow-xl shadow-accent/20"
                disabled={!selectedParty || isCasting}
                onClick={handleCastVote}
              >
                {isCasting ? (
                  <>Processing...</>
                ) : (
                  <>
                    Cast My Vote
                    <ChevronRight className="ml-2" />
                  </>
                )}
              </Button>
            </div>
          </div>
        ) : (
          <div className="max-w-md mx-auto py-12 text-center space-y-8 bg-white p-12 rounded-[3rem] shadow-2xl border">
            <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto text-green-600">
              <CheckCircle2 size={64} />
            </div>
            <div className="space-y-4">
              <h2 className="text-4xl font-extrabold text-primary">Thank You for Voting!</h2>
              <p className="text-xl text-muted-foreground">
                Your democratic duty is complete. Your vote has been securely and anonymously recorded.
              </p>
            </div>
            <Button onClick={() => router.push("/")} size="lg" className="w-full h-14 rounded-2xl">
              Return to Homepage
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
