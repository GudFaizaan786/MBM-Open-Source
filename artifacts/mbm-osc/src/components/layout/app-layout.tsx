import { Link, useLocation } from "wouter";
import { useClerk, useUser } from "@clerk/react";
import { useGetMe, useGetNotifications } from "@workspace/api-client-react";
import { LayoutDashboard, Compass, Trophy, PlusCircle, Settings, LogOut, Code2, Menu, User, Users, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { NotificationBell } from "@/components/notification-bell";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { user } = useUser();
  const { signOut } = useClerk();
  const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");
  const { data: me } = useGetMe();
  const { data: notifications } = useGetNotifications({ unreadOnly: true });

  const profileUsername = me?.username ?? null;
  const unreadCount = notifications?.length ?? 0;

  const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Explore", href: "/explore", icon: Compass },
    { name: "Leaderboard", href: "/leaderboard", icon: Trophy },
    { name: "Study Groups", href: "/groups", icon: Users, badge: unreadCount > 0 ? unreadCount : undefined },
  ];

  const NavLinks = () => (
    <>
      <div className="space-y-1">
        {navigation.map((item) => {
          const isActive = location === item.href || location.startsWith(item.href + "/");
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${isActive ? "bg-primary/10 text-primary font-medium" : "text-muted-foreground hover:text-foreground hover:bg-muted"}`}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              <span className="flex-1">{item.name}</span>
              {item.badge !== undefined && (
                <Badge className="h-4 min-w-4 px-1 text-[10px] leading-none bg-primary text-primary-foreground">
                  {item.badge > 99 ? "99+" : item.badge}
                </Badge>
              )}
            </Link>
          );
        })}
      </div>
      <div className="mt-8 mb-4 px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
        Contribute
      </div>
      <div className="space-y-1">
        <Link href="/new-repo" className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${location === "/new-repo" ? "bg-primary/10 text-primary font-medium" : "text-muted-foreground hover:text-foreground hover:bg-muted"}`}>
          <PlusCircle className="h-4 w-4" />
          New Repository
        </Link>
      </div>
    </>
  );

  const UserFooter = () => (
    <div className="p-4 border-t border-border">
      <div className="flex items-center gap-3 px-3 py-2 mb-2 rounded-md">
        <Avatar className="h-8 w-8 border border-border">
          <AvatarImage src={user?.imageUrl} />
          <AvatarFallback><User className="h-4 w-4" /></AvatarFallback>
        </Avatar>
        <div className="flex flex-col flex-1 min-w-0">
          <span className="text-sm font-medium truncate">{me?.displayName || user?.fullName || user?.username}</span>
          {profileUsername && (
            <span className="text-xs text-muted-foreground truncate">@{profileUsername}</span>
          )}
        </div>
      </div>
      <div className="space-y-1">
        {profileUsername ? (
          <Link href={`/u/${profileUsername}`} className="flex items-center gap-3 px-3 py-2 text-sm rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
            <User className="h-4 w-4" />
            Profile
          </Link>
        ) : (
          <span className="flex items-center gap-3 px-3 py-2 text-sm rounded-md text-muted-foreground opacity-40 cursor-default select-none">
            <User className="h-4 w-4" />
            Profile
          </span>
        )}
        <Link href="/card" className="flex items-center gap-3 px-3 py-2 text-sm rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
          <Share2 className="h-4 w-4" />
          <span className="flex-1">My Card</span>
        </Link>
        <Link href="/settings" className="flex items-center gap-3 px-3 py-2 text-sm rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
          <Settings className="h-4 w-4" />
          Settings
        </Link>
        <button onClick={() => signOut({ redirectUrl: basePath || "/" })} className="w-full flex items-center gap-3 px-3 py-2 text-sm rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors">
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 border-b border-border bg-card">
        <div className="flex items-center gap-2">
          <Code2 className="h-6 w-6 text-primary" />
          <span className="font-bold tracking-tight">MBM OSC</span>
        </div>
        <div className="flex items-center gap-1">
          <NotificationBell />
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon"><Menu className="h-5 w-5" /></Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0 bg-sidebar border-r-border flex flex-col">
              <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
              <div className="p-4 border-b border-border flex items-center gap-2">
                <Code2 className="h-6 w-6 text-primary" />
                <span className="font-bold tracking-tight text-sidebar-foreground">MBM OSC</span>
              </div>
              <div className="flex-1 overflow-y-auto py-4 px-3">
                <NavLinks />
              </div>
              <UserFooter />
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Desktop Sidebar */}
      <div className="hidden md:flex w-64 flex-col fixed inset-y-0 left-0 border-r border-border bg-sidebar z-10">
        <div className="h-16 flex items-center gap-2 px-6 border-b border-border">
          <Code2 className="h-6 w-6 text-primary" />
          <span className="font-bold text-lg tracking-tight text-sidebar-foreground flex-1">MBM OSC</span>
          <NotificationBell />
        </div>
        <div className="flex-1 overflow-y-auto py-6 px-3">
          <NavLinks />
        </div>
        <UserFooter />
      </div>

      {/* Main Content */}
      <div className="flex-1 md:ml-64 flex flex-col min-h-screen">
        <main className="flex-1 p-4 md:p-8">
          {children}
        </main>
        <footer className="py-6 text-center text-sm text-muted-foreground border-t border-border">
          Built with passion for MBM by Studium Devs
        </footer>
      </div>
    </div>
  );
}
