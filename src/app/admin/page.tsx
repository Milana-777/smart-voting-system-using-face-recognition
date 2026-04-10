
"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/navbar";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { useVotingStore } from "@/lib/store";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from "recharts";
import { Users, Vote as VoteIcon, ShieldCheck, Database, Search, Fingerprint, MapPin, Eye, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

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
    { name: "TDP", value: votes.filter(v => v.party === "TDP").length, color: "#facc15" },
    { name: "YSRCP", value: votes.filter(v => v.party === "YSRCP").length, color: "#2563eb" },
    { name: "BJP", value: votes.filter(v => v.party === "BJP").length, color: "#f97316" },
    { name: "Congress", value: votes.filter(v => v.party === "Congress").length, color: "#16a34a" },
    { name: "NOTA", value: votes.filter(v => v.party === "NOTA").length, color: "#94a3b8" },
  ];

  const totalVotes = votes.length;
  const totalRegistered = users.length;
  const turnout = totalRegistered > 0 ? (totalVotes / totalRegistered) * 100 : 0;

  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    user.aadhaar.includes(searchQuery)
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-100">
      <Navbar />
      
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-10 space-y-10">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest rounded-full">Secure Control</span>
              <div className="flex items-center gap-1 text-[10px] font-bold text-green-600">
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                Live Sync Active
              </div>
            </div>
            <h1 className="text-5xl font-black text-slate-900 tracking-tight">System Console</h1>
            <p className="text-slate-500 font-medium">Monitoring biometric enrollment and ballot integrity.</p>
          </div>
          <div className="bg-white border p-4 rounded-3xl shadow-xl flex items-center gap-6 min-w-[240px]">
             <div className="flex flex-col">
               <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Server Time</span>
               <span className="text-2xl font-mono font-bold text-primary">{currentTime}</span>
             </div>
             <div className="w-px h-10 bg-slate-100" />
             <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400">
               <Clock size={24} />
             </div>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard title="Total Registry" value={totalRegistered} icon={<Users size={24} />} trend="Voters" color="blue" />
          <StatCard title="Ballots Cast" value={totalVotes} icon={<VoteIcon size={24} />} trend={`${turnout.toFixed(1)}% Participation`} color="amber" />
          <StatCard title="Biometric IDs" value={users.filter(u => !!u.faceEncoding).length} icon={<Fingerprint size={24} />} trend="Verified" color="emerald" />
          <StatCard title="Security Level" value="MAX" icon={<ShieldCheck size={24} />} trend="Active" color="indigo" />
        </div>

        <Tabs defaultValue="registry" className="space-y-8">
          <TabsList className="bg-white/50 backdrop-blur-md border p-1.5 rounded-[2rem] h-16 inline-flex shadow-xl">
            <TabsTrigger value="registry" className="rounded-3xl px-10 font-bold data-[state=active]:bg-primary data-[state=active]:text-white transition-all">Voter Registry</TabsTrigger>
            <TabsTrigger value="analytics" className="rounded-3xl px-10 font-bold data-[state=active]:bg-primary data-[state=active]:text-white transition-all">Live Analytics</TabsTrigger>
            <TabsTrigger value="ledger" className="rounded-3xl px-10 font-bold data-[state=active]:bg-primary data-[state=active]:text-white transition-all">Detailed Ledger</TabsTrigger>
          </TabsList>

          <TabsContent value="registry">
            <Card className="rounded-[3rem] border-none shadow-2xl bg-white p-8">
              <div className="flex flex-col sm:flex-row justify-between items-center mb-10 gap-6">
                <div>
                  <CardTitle className="text-3xl font-black text-slate-900">Official Voter Registry</CardTitle>
                  <CardDescription className="font-medium text-slate-500">Search and verify registered individuals with photos.</CardDescription>
                </div>
                <div className="relative w-full sm:w-80">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                  <Input placeholder="Search name or Aadhaar..." className="h-14 pl-12 rounded-2xl bg-slate-50 border-none shadow-inner" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                </div>
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-slate-100 hover:bg-transparent">
                      <TableHead className="font-black text-slate-400 uppercase tracking-widest text-[10px]">Identity</TableHead>
                      <TableHead className="font-black text-slate-400 uppercase tracking-widest text-[10px]">Aadhaar (UID)</TableHead>
                      <TableHead className="font-black text-slate-400 uppercase tracking-widest text-[10px]">Mobile Contact</TableHead>
                      <TableHead className="font-black text-slate-400 uppercase tracking-widest text-[10px]">Status</TableHead>
                      <TableHead className="font-black text-slate-400 uppercase tracking-widest text-[10px]">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.length > 0 ? filteredUsers.map((user) => (
                      <TableRow key={user.id} className="border-slate-50 group transition-all hover:bg-slate-50/50">
                        <TableCell className="py-4">
                          <div className="flex items-center gap-4">
                            <div className="relative">
                              <Avatar className="w-14 h-14 rounded-2xl border-2 border-white shadow-lg ring-1 ring-slate-100">
                                <AvatarImage src={user.photo} className="object-cover" />
                                <AvatarFallback className="bg-primary/10 text-primary font-bold">{user.name.charAt(0)}</AvatarFallback>
                              </Avatar>
                              <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 border-2 border-white rounded-full" />
                            </div>
                            <div className="flex flex-col">
                              <span className="font-black text-slate-900 text-base">{user.name}</span>
                              <span className="text-[10px] font-bold text-slate-400 uppercase">Reg: {new Date().toLocaleDateString()}</span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="font-mono text-xs font-bold text-slate-600 tracking-tighter">
                          {user.aadhaar.slice(0,4)} {user.aadhaar.slice(4,8)} {user.aadhaar.slice(8,12)}
                        </TableCell>
                        <TableCell className="font-bold text-slate-600">+91 {user.mobile}</TableCell>
                        <TableCell>
                          <div className={cn(
                            "inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest",
                            user.hasVoted ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"
                          )}>
                            {user.hasVoted ? "Voted ✅" : "Registered ⚡"}
                          </div>
                        </TableCell>
                        <TableCell>
                          <button className="p-2 rounded-xl text-slate-400 hover:bg-white hover:text-primary hover:shadow-lg transition-all">
                            <Eye size={20} />
                          </button>
                        </TableCell>
                      </TableRow>
                    )) : (
                      <TableRow>
                        <TableCell colSpan={5} className="h-40 text-center text-slate-400 font-bold">No registered voters found.</TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="analytics">
            <div className="grid lg:grid-cols-3 gap-10">
              <Card className="lg:col-span-2 rounded-[3rem] border-none shadow-2xl bg-white p-10">
                <CardHeader className="p-0 mb-10">
                  <CardTitle className="text-3xl font-black">Live Ballot Distribution</CardTitle>
                  <CardDescription className="font-medium">Real-time vote count per authorized party.</CardDescription>
                </CardHeader>
                <div className="h-[400px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={partyVotes}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 900, fill: '#64748b' }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 900, fill: '#64748b' }} />
                      <Tooltip 
                        cursor={{ fill: 'rgba(0,0,0,0.02)' }} 
                        contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.1)', padding: '16px' }} 
                        labelStyle={{ fontWeight: 900, color: '#0f172a', marginBottom: '4px' }}
                      />
                      <Bar dataKey="value" radius={[12, 12, 0, 0]} barSize={60}>
                        {partyVotes.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card className="rounded-[3rem] border-none shadow-2xl bg-white p-10 flex flex-col items-center justify-center">
                <CardHeader className="p-0 text-center w-full mb-10">
                  <CardTitle className="text-2xl font-black">Election Turnout</CardTitle>
                  <CardDescription className="font-medium">Voter participation rate.</CardDescription>
                </CardHeader>
                <div className="h-[280px] w-full relative flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'Voted', value: totalVotes, color: '#4f46e5' },
                          { name: 'Remaining', value: Math.max(0, totalRegistered - totalVotes), color: '#f1f5f9' }
                        ]}
                        cx="50%"
                        cy="50%"
                        innerRadius={80}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        <Cell fill="#4f46e5" />
                        <Cell fill="#f1f5f9" />
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-4xl font-black text-slate-900">{turnout.toFixed(1)}%</span>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Turnout</span>
                  </div>
                </div>
                <div className="mt-8 space-y-3 w-full">
                  <div className="flex justify-between items-center text-sm font-bold">
                    <span className="text-slate-500">Target</span>
                    <span className="text-slate-900">{totalRegistered} Registry</span>
                  </div>
                  <div className="flex justify-between items-center text-sm font-bold">
                    <span className="text-slate-500">Achieved</span>
                    <span className="text-primary">{totalVotes} Ballots</span>
                  </div>
                </div>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="ledger">
             <Card className="rounded-[3rem] border-none shadow-2xl bg-white p-8">
              <div className="mb-10">
                <CardTitle className="text-3xl font-black text-slate-900">Election Audit Ledger</CardTitle>
                <CardDescription className="font-medium text-slate-500">Transparent list showing exactly who voted for which party.</CardDescription>
              </div>
              <Table>
                <TableHeader>
                  <TableRow className="border-slate-100">
                    <TableHead className="font-black text-slate-400 uppercase tracking-widest text-[10px]">Voter Photo</TableHead>
                    <TableHead className="font-black text-slate-400 uppercase tracking-widest text-[10px]">Name & Aadhaar</TableHead>
                    <TableHead className="font-black text-slate-400 uppercase tracking-widest text-[10px]">Timestamp</TableHead>
                    <TableHead className="font-black text-slate-400 uppercase tracking-widest text-[10px]">Voted For</TableHead>
                    <TableHead className="font-black text-slate-400 uppercase tracking-widest text-[10px]">Audit Link</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.filter(u => u.hasVoted).length > 0 ? users.filter(u => u.hasVoted).map((user) => (
                    <TableRow key={user.id} className="border-slate-50">
                      <TableCell>
                        <Avatar className="w-12 h-12 rounded-2xl border border-slate-100 shadow-sm">
                          <AvatarImage src={user.photo} className="object-cover" />
                        </Avatar>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-black text-slate-900">{user.name}</span>
                          <span className="text-[10px] font-mono font-bold text-slate-400">ID: {user.aadhaar}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-bold text-slate-600 text-xs">
                        {user.votedAt ? new Date(user.votedAt).toLocaleString() : 'N/A'}
                      </TableCell>
                      <TableCell>
                        <span className={cn(
                          "px-4 py-1.5 rounded-xl font-black text-[10px] uppercase tracking-widest",
                          user.votedFor === "TDP" && "bg-yellow-100 text-yellow-700",
                          user.votedFor === "YSRCP" && "bg-blue-100 text-blue-700",
                          user.votedFor === "BJP" && "bg-orange-100 text-orange-700",
                          user.votedFor === "Congress" && "bg-green-100 text-green-700",
                          user.votedFor === "NOTA" && "bg-slate-100 text-slate-700"
                        )}>
                          {user.votedFor}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="text-[10px] font-mono text-slate-300">HASH_{user.id.slice(0,8).toUpperCase()}</span>
                      </TableCell>
                    </TableRow>
                  )) : (
                    <TableRow>
                      <TableCell colSpan={5} className="h-40 text-center text-slate-400 font-bold">No votes have been cast yet.</TableCell>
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

function StatCard({ title, value, icon, trend, color }: any) {
  const themes: any = { 
    blue: "bg-blue-600 text-white shadow-blue-200", 
    amber: "bg-amber-500 text-white shadow-amber-200", 
    emerald: "bg-emerald-600 text-white shadow-emerald-200", 
    indigo: "bg-indigo-600 text-white shadow-indigo-200" 
  };
  return (
    <Card className={cn("rounded-[2.5rem] border-none shadow-2xl p-8 transition-transform hover:scale-[1.02]", themes[color])}>
      <div className="flex items-start justify-between mb-6">
        <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-md">{icon}</div>
        <div className="text-[10px] font-black px-3 py-1 rounded-full bg-white/20 backdrop-blur-md uppercase tracking-widest">{trend}</div>
      </div>
      <div>
        <p className="text-xs font-black text-white/70 uppercase tracking-widest mb-1">{title}</p>
        <p className="text-4xl font-black">{value}</p>
      </div>
    </Card>
  );
}
