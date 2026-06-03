import { PublicLayout } from "@/components/layout/public-layout";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Code2, GitCommit, Users, Zap, TerminalSquare, BookMarked, Layers } from "lucide-react";

export default function LandingPage() {
  return (
    <PublicLayout>
      <div className="flex flex-col">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-border">
          <div className="absolute inset-0 bg-grid-white/5 bg-grid bg-[length:32px_32px] pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent pointer-events-none" />
          
          <div className="container mx-auto px-4 pt-32 pb-24 relative z-10">
            <div className="max-w-3xl mx-auto text-center space-y-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-4">
                <Code2 className="h-4 w-4" />
                MBM University Open Source
              </div>
              <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-foreground">
                Build the future of <br className="hidden md:block"/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-500">MBM Campus.</span>
              </h1>
              <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
                The open-source hub for MBM students. Share notes, collaborate on projects, submit assignments, and build your developer portfolio before you even graduate.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
                <Link href="/sign-up">
                  <Button size="lg" className="h-12 px-8 text-base w-full sm:w-auto font-semibold">
                    Start Contributing
                  </Button>
                </Link>
                <Link href="/explore">
                  <Button size="lg" variant="outline" className="h-12 px-8 text-base w-full sm:w-auto">
                    Explore Repositories
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-24 bg-background">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-3 gap-8">
              <div className="p-6 rounded-2xl bg-card border border-border shadow-sm">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-6">
                  <BookMarked className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Share Knowledge</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Upload class notes, assignment solutions, and study guides. Help your juniors and leave a legacy.
                </p>
              </div>
              
              <div className="p-6 rounded-2xl bg-card border border-border shadow-sm">
                <div className="h-12 w-12 rounded-lg bg-blue-500/10 flex items-center justify-center mb-6">
                  <GitCommit className="h-6 w-6 text-blue-500" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Track Contributions</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Every note shared and project built builds your contribution graph. Show off your streaks and consistency.
                </p>
              </div>
              
              <div className="p-6 rounded-2xl bg-card border border-border shadow-sm">
                <div className="h-12 w-12 rounded-lg bg-orange-500/10 flex items-center justify-center mb-6">
                  <Trophy className="h-6 w-6 text-orange-500" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Campus Leaderboard</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Compete with peers across branches and years. Earn your spot on the top contributor leaderboard.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Categories Section */}
        <section className="py-24 border-t border-border bg-muted/20">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-12">Everything in one place</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
              {[
                { name: "Assignments", icon: Layers, color: "text-blue-500" },
                { name: "Notes", icon: BookMarked, color: "text-green-500" },
                { name: "Projects", icon: TerminalSquare, color: "text-purple-500" },
                { name: "Skills", icon: Zap, color: "text-orange-500" }
              ].map(cat => (
                <div key={cat.name} className="flex flex-col items-center justify-center p-8 rounded-xl border border-border bg-card hover:border-primary/50 transition-colors">
                  <cat.icon className={`h-8 w-8 mb-4 ${cat.color}`} />
                  <span className="font-semibold">{cat.name}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
// Needed trophy icon import fix
import { Trophy } from "lucide-react";
