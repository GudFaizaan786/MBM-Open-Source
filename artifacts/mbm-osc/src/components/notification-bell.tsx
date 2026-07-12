import { useEffect, useRef } from "react";
import { useGetNotifications, getGetNotificationsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Bell, Star, Users, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatDistanceToNow } from "date-fns";
import { useLocation } from "wouter";

interface NotificationItem {
  id: number;
  type: string;
  title: string;
  message?: string | null;
  link?: string | null;
  isRead: boolean;
  createdAt: string;
}

function notifIcon(type: string) {
  if (type === "star") return <Star className="h-3.5 w-3.5 text-yellow-500" />;
  if (type === "group_join" || type === "group_invite") return <Users className="h-3.5 w-3.5 text-blue-400" />;
  return <Info className="h-3.5 w-3.5 text-muted-foreground" />;
}

export function NotificationBell() {
  const queryClient = useQueryClient();
  const [, navigate] = useLocation();
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const { data: notifications = [] } = useGetNotifications({ unreadOnly: false });

  const unread = (notifications as NotificationItem[]).filter((n) => !n.isRead);
  const unreadCount = unread.length;

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      queryClient.invalidateQueries({ queryKey: getGetNotificationsQueryKey({ unreadOnly: false }) });
    }, 60_000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [queryClient]);

  async function markAllRead() {
    await fetch("/api/notifications/read", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: [] }),
    });
    queryClient.invalidateQueries({ queryKey: getGetNotificationsQueryKey({ unreadOnly: false }) });
    queryClient.invalidateQueries({ queryKey: getGetNotificationsQueryKey({ unreadOnly: true }) });
  }

  async function markOneRead(id: number, link?: string | null) {
    await fetch("/api/notifications/read", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: [id] }),
    });
    queryClient.invalidateQueries({ queryKey: getGetNotificationsQueryKey({ unreadOnly: false }) });
    queryClient.invalidateQueries({ queryKey: getGetNotificationsQueryKey({ unreadOnly: true }) });
    if (link) navigate(link);
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative h-8 w-8 shrink-0">
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 h-4 min-w-4 px-0.5 rounded-full bg-red-500 text-[10px] font-bold text-white flex items-center justify-center leading-none">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0 bg-card border-border" sideOffset={8}>
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <span className="font-semibold text-sm">Notifications</span>
          {unreadCount > 0 && (
            <Button variant="ghost" size="sm" className="h-auto py-0.5 px-2 text-xs text-muted-foreground hover:text-foreground" onClick={markAllRead}>
              Mark all read
            </Button>
          )}
        </div>

        <ScrollArea className="max-h-80">
          {(notifications as NotificationItem[]).length === 0 ? (
            <div className="py-10 text-center text-sm text-muted-foreground">No notifications yet</div>
          ) : (
            <div className="divide-y divide-border">
              {(notifications as NotificationItem[]).slice(0, 20).map((n) => (
                <button
                  key={n.id}
                  onClick={() => markOneRead(n.id, n.link)}
                  className={`w-full text-left flex items-start gap-3 px-4 py-3 hover:bg-muted/50 transition-colors ${!n.isRead ? "bg-primary/5" : ""}`}
                >
                  <div className="mt-0.5 shrink-0">{notifIcon(n.type)}</div>
                  <div className="flex-1 min-w-0 space-y-0.5">
                    <p className="text-sm font-medium leading-tight truncate">{n.title}</p>
                    {n.message && <p className="text-xs text-muted-foreground leading-tight line-clamp-2">{n.message}</p>}
                    <p className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                    </p>
                  </div>
                  {!n.isRead && <span className="mt-1.5 h-2 w-2 rounded-full bg-primary shrink-0" />}
                </button>
              ))}
            </div>
          )}
        </ScrollArea>

        {(notifications as NotificationItem[]).length > 0 && (
          <div className="px-4 py-2 border-t border-border">
            <p className="text-xs text-center text-muted-foreground">{(notifications as NotificationItem[]).length} total notifications</p>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
