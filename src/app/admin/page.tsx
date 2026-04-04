"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/navbar";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { useVotingStore } from "@/lib/store";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Users, Vote, TrendingUp, ShieldCheck, Activity, Award } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AdminDashboard() {
  const { users, votes } = useVotingStore();
  const [mounted, setMounted] = useState(false);
  const [currentTime, setCurrentTime] = useState("");

  useEffect(() => {
    setMounted(true);
    setCurrentTime(new Date().toLocaleTimeString());
    const interval = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  if (!mounted) return null;

  const partyVotes = [
    { name: "TDP", votes: votes.filter(v => v.party === "TDP").length, color: "hsl(48, 96%, 53%)" },
    { name: "YSRCP", votes: votes.filter(v => v.party === "YSRCP").length, color: "hsl(221, 83%, 53%)" },
    { name: "BJP", votes: votes.filter(v => v.party === "BJP").length, color: "hsl(25, 95%, 53%)" },
    { name: "Congress", votes: votes.filter(v => v.party === "Congress").length, color: "hsl(142, 71%, 45%)" },
    { name: "NOTA", votes: votes.filter(v => v.party === "NOTA").length, color: "hsl(0, 0%, 63%)" },
  ];

  const totalVotes = votes.length;
  const totalRegistered = users.length;
  const turnout = totalRegistered > 0 ? (totalVotes / totalRegistered) * 100 : 0;
  const leadingParty = partyVotes.length > 0 ? partyVotes.sort((a,b) => b.votes - a.votes)[0].name : "N/A";

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />
      
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8 space-y-8">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-4xl font-extrabold text-primary flex items-center gap-2">
              <ShieldCheck className="text-accent" />
              Election Control Center
            </h1>
            <p className="text-muted-foreground mt-1">Real-time monitoring of voting activities and results.</p>
          </div>
          <div className="bg-white border rounded-2xl px-6 py-3 shadow-sm flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-sm font-bold text-slate-700 uppercase tracking-wider">Live Results</span>
            </div>
            <div className="w-px h-4 bg-slate-200" />
            <span className="text-sm text-slate-500 font-mono">{currentTime}</span>
          </div>
        </header>

        {/* Top Level Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard 
            title="Registered Voters" 
            value={totalRegistered} 
            icon={<Users className="text-blue-600" />} 
            trend="+12% from last hour" 
            color="blue"
          />
          <StatCard 
            title="Total Votes Cast" 
            value={totalVotes} 
            icon={<Vote className="text-purple-600" />} 
            trend={`${turnout.toFixed(1)}% voter turnout`} 
            color="purple"
          />
          <StatCard 
            title="System Uptime" 
            value="99.99%" 
            icon={<Activity className="text-emerald-600" />} 
            trend="Secure & Operational" 
            color="emerald"
          />
          <StatCard 
            title="Leading Party" 
            value={leadingParty} 
            icon={<Award className="text-amber-600" />} 
            trend="Current majority" 
            color="amber"
          />
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Chart */}
          <Card className="lg:col-span-2 rounded-[2rem] border-none shadow-xl shadow-slate-200/50">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-2xl font-bold">Party Wise Vote Distribution</CardTitle>
                <CardDescription>Visual breakdown of ballots across all contestants</CardDescription>
              </div>
              <TrendingUp className="text-muted-foreground" />
            </CardHeader>
            <CardContent className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={partyVotes}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#64748b', fontSize: 14, fontWeight: 500 }}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#64748b', fontSize: 12 }}
                  />
                  <Tooltip 
                    cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                  />
                  <Bar dataKey="votes" radius={[8, 8, 0, 0]}>
                    {partyVotes.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* User List or Activity */}
          <Card className="rounded-[2rem] border-none shadow-xl shadow-slate-200/50">
            <CardHeader>
              <CardTitle className="text-2xl font-bold">Recent Registrations</CardTitle>
              <CardDescription>Latest voters added to the registry</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {users.slice(-5).reverse().map((user) => (
                  <div key={user.id} className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-primary font-bold">
                      {user.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-slate-800 truncate">{user.name}</p>
                      <p className="text-xs text-muted-foreground">ID: {user.aadhaar.replace(/.(?=.{4})/g, "x")}</p>
                    </div>
                    <div className={cn(
                      "text-[10px] px-2 py-1 rounded-full font-bold uppercase",
                      user.hasVoted ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"
                    )}>
                      {user.hasVoted ? "Voted" : "Pending"}
                    </div>
                  </div>
                ))}
                {users.length === 0 && (
                  <div className="text-center py-12 text-muted-foreground">
                    No users registered yet.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

const colorVariants: Record<string, string> = {
  blue: "bg-blue-50 text-blue-700",
  purple: "bg-purple-50 text-purple-700",
  emerald: "bg-emerald-50 text-emerald-700",
  amber: "bg-amber-50 text-amber-700",
};

function StatCard({ title, value, icon, trend, color }: { title: string, value: string | number, icon: React.ReactNode, trend: string, color: string }) {
  return (
    <Card className="rounded-[2rem] border-none shadow-xl shadow-slate-200/50 transition-transform hover:-translate-y-1">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center">
            {icon}
          </div>
          <div className={cn("text-xs font-bold px-2.5 py-1 rounded-full", colorVariants[color] || "bg-slate-50 text-slate-700")}>
            {trend}
          </div>
        </div>
        <div className="space-y-1">
          <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">{title}</p>
          <p className="text-4xl font-black text-slate-900">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}
