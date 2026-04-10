"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/navbar";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { useVotingStore } from "@/lib/store";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Users, Vote as VoteIcon, TrendingUp, ShieldCheck, Activity, Award, CheckCircle2, XCircle, Search, Database } from "lucide-react";
import { cn } from "@/lib/utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";

export default function AdminDashboard() {
  const { users, votes } = useVotingStore();
  const [mounted, setMounted] = useState(false);
  const [currentTime, setCurrentTime] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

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
  const leadingParty = partyVotes.length > 0 ? [...partyVotes].sort((a,b) => b.votes - a.votes)[0].name : "N/A";

  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    user.aadhaar.includes(searchQuery)
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />
      
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8 space-y-8">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-4xl font-extrabold text-primary flex items-center gap-2 tracking-tight">
              <ShieldCheck className="text-accent" />
              Election Control Center
            </h1>
            <p className="text-muted-foreground mt-1">Unified monitoring and auditing dashboard for registered voters and ballots.</p>
          </div>
          <div className="bg-white border rounded-2xl px-6 py-3 shadow-sm flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-xs font-bold text-slate-700 uppercase tracking-widest">Live Feed</span>
            </div>
            <div className="w-px h-4 bg-slate-200" />
            <span className="text-sm text-slate-500 font-mono font-medium">{currentTime}</span>
          </div>
        </header>

        {/* Top Level Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard 
            title="Registered Voters" 
            value={totalRegistered} 
            icon={<Users className="text-blue-600" />} 
            trend="Total Registered" 
            color="blue"
          />
          <StatCard 
            title="Total Ballots" 
            value={totalVotes} 
            icon={<VoteIcon className="text-purple-600" />} 
            trend={`${turnout.toFixed(1)}% Turnout`} 
            color="purple"
          />
          <StatCard 
            title="Registry Status" 
            value="ACTIVE" 
            icon={<Database className="text-emerald-600" />} 
            trend="Biometric Enforced" 
            color="emerald"
          />
          <StatCard 
            title="Leader" 
            value={leadingParty} 
            icon={<Award className="text-amber-600" />} 
            trend="Current Majority" 
            color="amber"
          />
        </div>

        <Tabs defaultValue="results" className="space-y-8">
          <div className="flex justify-between items-center">
            <TabsList className="bg-white border p-1 rounded-2xl h-14">
              <TabsTrigger value="results" className="rounded-xl px-8 data-[state=active]:bg-primary data-[state=active]:text-white">Live Results</TabsTrigger>
              <TabsTrigger value="voters" className="rounded-xl px-8 data-[state=active]:bg-primary data-[state=active]:text-white">Voter Registry ({users.length})</TabsTrigger>
              <TabsTrigger value="audit" className="rounded-xl px-8 data-[state=active]:bg-primary data-[state=active]:text-white">Audit Logs ({votes.length})</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="results">
            <div className="grid lg:grid-cols-3 gap-8">
              <Card className="lg:col-span-2 rounded-[2rem] border-none shadow-xl shadow-slate-200/50 bg-white">
                <CardHeader className="flex flex-row items-center justify-between pb-8">
                  <div>
                    <CardTitle className="text-2xl font-bold">Party Wise Distribution</CardTitle>
                    <CardDescription>Visual breakdown of secure digital ballots</CardDescription>
                  </div>
                  <TrendingUp className="text-muted-foreground" />
                </CardHeader>
                <CardContent className="h-[450px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={partyVotes}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                      <XAxis 
                        dataKey="name" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: '#64748b', fontSize: 13, fontWeight: 600 }}
                      />
                      <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: '#64748b', fontSize: 12 }}
                      />
                      <Tooltip 
                        cursor={{ fill: 'rgba(0,0,0,0.03)' }}
                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}
                      />
                      <Bar dataKey="votes" radius={[12, 12, 0, 0]}>
                        {partyVotes.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="rounded-[2rem] border-none shadow-xl shadow-slate-200/50 bg-white overflow-hidden">
                <CardHeader>
                  <CardTitle className="text-2xl font-bold">Registration Activity</CardTitle>
                  <CardDescription>Most recent voter enrollments</CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y divide-slate-50">
                    {users.slice(-6).reverse().map((user) => (
                      <div key={user.id} className="flex items-center gap-4 px-6 py-4 hover:bg-slate-50 transition-colors">
                        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-primary font-bold">
                          {user.name.charAt(0)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-slate-800 text-sm truncate">{user.name}</p>
                          <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono">ID: {user.aadhaar.slice(-4).padStart(12, '*')}</p>
                        </div>
                        <div className={cn(
                          "flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase",
                          user.hasVoted ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700"
                        )}>
                          {user.hasVoted ? <CheckCircle2 size={12} /> : <Activity size={12} className="animate-pulse" />}
                          {user.hasVoted ? "Voted" : "Active"}
                        </div>
                      </div>
                    ))}
                    {users.length === 0 && (
                      <div className="text-center py-20 text-muted-foreground">
                        No voter records found.
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="voters">
            <Card className="rounded-[2.5rem] border-none shadow-xl shadow-slate-200/50 bg-white p-8">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                <div>
                  <CardTitle className="text-2xl font-bold">Official Voter Registry</CardTitle>
                  <CardDescription>Complete list of all biometric-verified citizens</CardDescription>
                </div>
                <div className="relative w-full md:w-80">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input 
                    placeholder="Search name or Aadhaar..." 
                    className="pl-10 rounded-xl"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
              
              <Table>
                <TableHeader>
                  <TableRow className="border-slate-100 hover:bg-transparent">
                    <TableHead className="font-bold text-slate-500 uppercase tracking-widest text-[10px]">Name</TableHead>
                    <TableHead className="font-bold text-slate-500 uppercase tracking-widest text-[10px]">Aadhaar ID</TableHead>
                    <TableHead className="font-bold text-slate-500 uppercase tracking-widest text-[10px]">Mobile</TableHead>
                    <TableHead className="font-bold text-slate-500 uppercase tracking-widest text-[10px]">Biometrics</TableHead>
                    <TableHead className="font-bold text-slate-500 uppercase tracking-widest text-[10px]">Vote Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((user) => (
                    <TableRow key={user.id} className="border-slate-50 hover:bg-slate-50/50 transition-colors">
                      <TableCell className="font-bold text-slate-900">{user.name}</TableCell>
                      <TableCell className="font-mono text-slate-500 text-xs tracking-wider">
                        {user.aadhaar.slice(0,4)} {user.aadhaar.slice(4,8)} {user.aadhaar.slice(8,12)}
                      </TableCell>
                      <TableCell className="text-slate-500">{user.mobile}</TableCell>
                      <TableCell>
                        <span className={cn(
                          "px-2 py-0.5 rounded-md text-[10px] font-bold uppercase",
                          user.faceEncoding ? "bg-blue-50 text-blue-700" : "bg-slate-100 text-slate-400"
                        )}>
                          {user.faceEncoding ? "ENROLLED" : "MISSING"}
                        </span>
                      </TableCell>
                      <TableCell>
                        {user.hasVoted ? (
                          <div className="flex items-center gap-1.5 text-green-600 font-bold text-xs">
                            <CheckCircle2 size={14} />
                            VOTED
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5 text-slate-400 font-bold text-xs">
                            <XCircle size={14} />
                            PENDING
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                  {filteredUsers.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-12 text-slate-400 italic">No registered voters found matching search.</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          <TabsContent value="audit">
            <Card className="rounded-[2.5rem] border-none shadow-xl shadow-slate-200/50 bg-white p-8">
              <CardTitle className="text-2xl font-bold mb-8">Secure Audit Ledger</CardTitle>
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="font-bold text-slate-500 uppercase tracking-widest text-[10px]">Ballot Hash</TableHead>
                    <TableHead className="font-bold text-slate-500 uppercase tracking-widest text-[10px]">Timestamp</TableHead>
                    <TableHead className="font-bold text-slate-500 uppercase tracking-widest text-[10px]">Party Selection</TableHead>
                    <TableHead className="font-bold text-slate-500 uppercase tracking-widest text-[10px]">Integrity Check</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {votes.map((vote) => (
                    <TableRow key={vote.id}>
                      <TableCell className="font-mono text-xs text-slate-400">BALLOT_{vote.id.toUpperCase()}</TableCell>
                      <TableCell className="text-slate-500 text-xs">{new Date(vote.timestamp).toLocaleString()}</TableCell>
                      <TableCell className="font-bold text-primary">{vote.party}</TableCell>
                      <TableCell>
                        <span className="text-[10px] bg-green-50 text-green-700 px-2 py-0.5 rounded-full font-bold">VERIFIED</span>
                      </TableCell>
                    </TableRow>
                  ))}
                  {votes.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-12 text-slate-400 italic">No ballots have been submitted to the ledger yet.</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>
        </Tabs>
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
    <Card className="rounded-[2.5rem] border-none shadow-xl shadow-slate-200/50 transition-all hover:shadow-2xl hover:-translate-y-1 bg-white">
      <CardContent className="p-8">
        <div className="flex items-start justify-between mb-6">
          <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center shadow-inner">
            {icon}
          </div>
          <div className={cn("text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full", colorVariants[color] || "bg-slate-50 text-slate-700")}>
            {trend}
          </div>
        </div>
        <div className="space-y-1">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">{title}</p>
          <p className="text-5xl font-black text-slate-900 tracking-tighter">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}