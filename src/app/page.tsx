import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { ShieldCheck, Vote, Users, BarChart3, Fingerprint, Lock } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative py-20 overflow-hidden">
          <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-accent/5 rounded-full blur-3xl pointer-events-none" />
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-8 text-center lg:text-left">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 text-accent text-sm font-semibold">
                  <Fingerprint size={16} />
                  Next-Gen Biometric Authentication
                </div>
                <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tight text-primary leading-tight">
                  The Future of <br />
                  <span className="text-accent">Secure Democracy</span>
                </h1>
                <p className="text-xl text-muted-foreground max-w-xl mx-auto lg:mx-0">
                  Experience a tamper-proof voting system powered by AI-driven face recognition and liveness detection. Safe, transparent, and built for modern elections.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                  <Link href="/register">
                    <Button size="lg" className="w-full sm:w-auto px-8 h-14 text-lg font-semibold shadow-lg shadow-primary/20">
                      Voter Registration
                    </Button>
                  </Link>
                  <Link href="/login">
                    <Button size="lg" variant="outline" className="w-full sm:w-auto px-8 h-14 text-lg font-semibold bg-white/50 backdrop-blur">
                      Enter Voting Booth
                    </Button>
                  </Link>
                </div>
              </div>
              
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-primary to-accent rounded-[2rem] blur opacity-25 group-hover:opacity-40 transition duration-1000"></div>
                <div className="relative bg-white p-2 rounded-[2rem] shadow-2xl">
                   <img 
                    src="https://picsum.photos/seed/67/800/600" 
                    alt="Voting Interface" 
                    className="rounded-[1.75rem] w-full"
                    data-ai-hint="voting person"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-24 bg-white/50 border-y">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16 space-y-4">
              <h2 className="text-3xl font-bold tracking-tight text-primary sm:text-4xl">Built on Foundation of Trust</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">Our multi-layered security protocols ensure that every vote is authentic, counted, and anonymous.</p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              <FeatureCard 
                icon={<Fingerprint className="text-accent" />}
                title="Face Enrollment"
                description="Secure enrollment process capturing unique biometric features with AI-powered liveness detection."
              />
              <FeatureCard 
                icon={<Lock className="text-accent" />}
                title="Anti-Spoofing"
                description="Prevent fraud using static images or videos with real-time head movement and blink detection."
              />
              <FeatureCard 
                icon={<Vote className="text-accent" />}
                title="Secure Ballot"
                description="End-to-end encrypted ballot submission ensuring one-voter-one-vote protocol."
              />
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-primary rounded-[2.5rem] p-8 md:p-16 text-white grid md:grid-cols-4 gap-12 text-center">
              <div>
                <div className="text-4xl font-bold mb-2">100%</div>
                <div className="text-primary-foreground/70">Tamper-Proof</div>
              </div>
              <div>
                <div className="text-4xl font-bold mb-2">AI</div>
                <div className="text-primary-foreground/70">Driven Analytics</div>
              </div>
              <div>
                <div className="text-4xl font-bold mb-2">Zero</div>
                <div className="text-primary-foreground/70">Spoofing Risk</div>
              </div>
              <div>
                <div className="text-4xl font-bold mb-2">Instant</div>
                <div className="text-primary-foreground/70">Result Auditing</div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-white border-t py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <ShieldCheck className="text-primary" />
            <span className="font-bold text-xl text-primary">SecureVote AI</span>
          </div>
          <p className="text-sm text-muted-foreground">© 2024 SecureVote AI. Advanced Biometric Democracy Platform.</p>
          <div className="flex gap-6">
            <Link href="/admin" className="text-sm text-muted-foreground hover:text-primary">Admin</Link>
            <Link href="#" className="text-sm text-muted-foreground hover:text-primary">Privacy Policy</Link>
            <Link href="#" className="text-sm text-muted-foreground hover:text-primary">Security Documentation</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="p-8 rounded-[2rem] bg-white border hover:shadow-xl transition-all hover:-translate-y-1">
      <div className="w-12 h-12 bg-accent/10 rounded-2xl flex items-center justify-center mb-6">
        {icon}
      </div>
      <h3 className="text-xl font-bold mb-3 text-primary">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">{description}</p>
    </div>
  );
}