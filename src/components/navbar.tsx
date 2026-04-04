"use client";

import Link from "next/link";
import { ShieldCheck, UserCircle } from "lucide-react";

export function Navbar() {
  return (
    <nav className="border-b bg-white/50 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="bg-primary p-1.5 rounded-lg text-white group-hover:scale-110 transition-transform">
              <ShieldCheck size={24} />
            </div>
            <span className="font-bold text-xl tracking-tight text-primary">SecureVote AI</span>
          </Link>
          
          <div className="flex items-center gap-6">
            <Link href="/admin" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
              Admin Portal
            </Link>
            <Link href="/login" className="flex items-center gap-1 text-sm font-medium px-4 py-2 rounded-full bg-primary/10 text-primary hover:bg-primary/20 transition-all">
              <UserCircle size={18} />
              Voter Login
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}