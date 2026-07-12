import { Link, useLocation } from "wouter";
import { LayoutDashboard, Compass, PlusCircle, Users, User } from "lucide-react";
import { useGetMe } from "@workspace/api-client-react";

export function MobileBottomNav() {
  const [location] = useLocation();
  const { data: me } = useGetMe();

  const items = [
    { href: "/dashboard", icon: LayoutDashboard, label: "Home" },
    { href: "/explore",   icon: Compass,         label: "Explore" },
    { href: "/new-repo",  icon: PlusCircle,       label: "New",    accent: true },
    { href: "/groups",    icon: Users,            label: "Groups" },
    { href: me?.username ? `/u/${me.username}` : "/settings", icon: User, label: "Profile" },
  ];

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border flex items-center justify-around"
      style={{ height: "calc(64px + env(safe-area-inset-bottom))", paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      {items.map((item) => {
        const isActive = location === item.href || location.startsWith(item.href + "/");
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center justify-center flex-1 h-full gap-1 transition-colors ${
              item.accent
                ? "text-primary"
                : isActive
                ? "text-primary"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <item.icon
              className={`h-5 w-5 ${item.accent ? "stroke-[2.5]" : ""} ${isActive && item.accent ? "fill-primary/20" : ""}`}
            />
            <span className="text-[10px] font-medium leading-none">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
