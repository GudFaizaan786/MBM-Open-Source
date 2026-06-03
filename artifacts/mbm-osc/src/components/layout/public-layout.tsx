import { Link } from "wouter";
import { Code2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Show } from "@clerk/react";

export function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b border-border bg-card/50 backdrop-blur supports-[backdrop-filter]:bg-card/50 sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Code2 className="h-6 w-6 text-primary" />
            <span className="font-bold text-lg tracking-tight">MBM OSC</span>
          </div>
          <div className="flex items-center gap-4">
            <Show when="signed-out">
              <Link href="/sign-in">
                <Button variant="ghost">Sign In</Button>
              </Link>
              <Link href="/sign-up">
                <Button>Get Started</Button>
              </Link>
            </Show>
            <Show when="signed-in">
              <Link href="/dashboard">
                <Button>Go to Dashboard</Button>
              </Link>
            </Show>
          </div>
        </div>
      </header>
      <main className="flex-1">
        {children}
      </main>
      <footer className="py-8 text-center text-sm text-muted-foreground border-t border-border">
        <div className="container mx-auto">
          <p>Built with passion for MBM by Studium Devs</p>
        </div>
      </footer>
    </div>
  );
}
