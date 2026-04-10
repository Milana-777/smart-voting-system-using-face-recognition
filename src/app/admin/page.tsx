"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/navbar";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { useVotingStore } from "@/lib/store";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Users, Vote as VoteIcon, TrendingUp, ShieldCheck, Activity, Award, CheckCircle2, Search, Database } from "lucide-react";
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
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8 space-y-8">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-4xl font-extrabold text-primary flex items-center gap-2 tracking-tight">
              <ShieldCheck className="text-accent" />
              Election Control Center
            </h1>
            <p className="text-muted-foreground mt-1">Unified monitoring for registered voters and secure digital ballots.</p>
          </div>
          <div className="bg-white border rounded-2xl px-6 py-3 shadow-sm flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-xs font-bold text-slate-700 uppercase tracking-widest">Live</span>
            </div>
            <div className="w-px h-4 bg-slate-200" />
            <span className="text-sm text-slate-500 font-mono font-medium">{currentTime}</span>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard title="Total Voters" value={totalRegistered} icon={<Users className="text-blue-600" />} trend="Registered" color="blue" />
          <StatCard title="Ballots Cast" value={totalVotes} icon={<VoteIcon className="text-purple-600" />} trend={`${turnout.toFixed(1)}% Turnout`} color="purple" />
          <StatCard title="Registry Status" value="ACTIVE" icon={<Database className="text-emerald-600" />} trend="Syncing" color="emerald" />
          <StatCard title="Current Leader" value={leadingParty} icon={<Award className="text-amber-600" />} trend="Majority" color="amber" />
        </div>

        <Tabs defaultValue="results" className="space-y-8">
          <TabsList className="bg-white border p-1 rounded-2xl h-14 w-full sm:w-auto">
            <TabsTrigger value="results" className="rounded-xl px-8 data-[state=active]:bg-primary data-[state=active]:text-white">Live Results</TabsTrigger>
            <TabsTrigger value="voters" className="rounded-xl px-8 data-[state=active]:bg-primary data-[state=active]:text-white">Registry ({users.length})</TabsTrigger>
            <TabsTrigger value="audit" className="rounded-xl px-8 data-[state=active]:bg-primary data-[state=active]:text-white">Audit Ledger ({votes.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="results">
            <div className="grid lg:grid-cols-3 gap-8">
              <Card className="lg:col-span-2 rounded-[2rem] border-none shadow-xl bg-white">
                <CardHeader>
                  <CardTitle className="text-2xl font-bold">Party Wise Distribution</CardTitle>
                </CardHeader>
                <CardContent className="h-[400px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={partyVotes}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} />
                      <YAxis axisLine={false} tickLine={false} />
                      <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px rgba(0,0,0,0.1)' }} />
                      <Bar dataKey="votes" radius={[10, 10, 0, 0]}>
                        {partyVotes.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="rounded-[2rem] border-none shadow-xl bg-white">
                <CardHeader>
                  <CardTitle className="text-xl font-bold">Recent Activity</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {users.slice(-5).reverse().map((user) => (
                    <div key={user.id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">
                        {user.name.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm truncate">{user.name}</p>
                        <p className="text-[10px] text-muted-foreground">ID: {user.aadhaar.slice(-4).padStart(12, '*')}</p>
                      </div>
                      <div className={cn("px-2 py-0.5 rounded-full text-[10px] font-bold", user.hasVoted ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700")}>
                        {user.hasVoted ? "Voted" : "Active"}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="voters">
            <Card className="rounded-[2rem] border-none shadow-xl bg-white p-6">
              <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
                <CardTitle className="text-2xl font-bold">Official Voter Registry</CardTitle>
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Search Registry..." className="pl-10 rounded-xl" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                </div>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Voter Name</TableHead>
                    <TableHead>Aadhaar</TableHead>
                    <TableHead>Mobile</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-bold">{user.name}</TableCell>
                      <TableCell className="font-mono text-xs">{user.aadhaar.slice(0,4)} {user.aadhaar.slice(4,8)} {user.aadhaar.slice(8,12)}</TableCell>
                      <TableCell>{user.mobile}</TableCell>
                      <TableCell>
                        {user.hasVoted ? (
                          <span className="flex items-center gap-1 text-green-600 font-bold text-xs"><CheckCircle2 size={14} /> VOTED</span>
                        ) : (
                          <span className="flex items-center gap-1 text-slate-400 font-bold text-xs"><Activity size={14} className="animate-pulse" /> REGISTERED</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          <TabsContent value="audit">
            <Card className="rounded-[2rem] border-none shadow-xl bg-white p-6">
              <CardTitle className="text-2xl font-bold mb-6">Anonymous Audit Ledger</CardTitle>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Ballot Signature</TableHead>
                    <TableHead>Timestamp</TableHead>
                    <TableHead>Party Selected</TableHead>
                    <TableHead>Integrity</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {votes.map((vote) => (
                    <TableRow key={vote.id}>
                      <TableCell className="font-mono text-xs text-slate-400">HASH_{vote.id.toUpperCase()}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{new Date(vote.timestamp).toLocaleString()}</TableCell>
                      <TableCell className="font-bold text-primary">{vote.party}</TableCell>
                      <TableCell><span className="text-[10px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-bold">ENCRYPTED</span></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

function StatCard({ title, value, icon, trend, color }: any) {
  const colors: any = { blue: "bg-blue-50 text-blue-600", purple: "bg-purple-50 text-purple-600", emerald: "bg-emerald-50 text-emerald-600", amber: "bg-amber-50 text-amber-600" };
  return (
    <Card className="rounded-[2rem] border-none shadow-lg bg-white p-6">
      <div className="flex items-start justify-between mb-4">
        <div className={cn("p-3 rounded-2xl", colors[color])}>{icon}</div>
        <div className={cn("text-[10px] font-bold px-2 py-1 rounded-full", colors[color])}>{trend}</div>
      </div>
      <div>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">{title}</p>
        <p className="text-4xl font-black text-slate-900">{value}</p>
      </div>
    </Card>
  );
}
