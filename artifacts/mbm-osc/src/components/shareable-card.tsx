import { useRef, useState } from "react";
import { toPng } from "html-to-image";
import { Code2, Flame, Trophy, Star, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface CardData {
  username: string;
  displayName: string;
  avatarUrl?: string | null;
  branch?: string | null;
  year?: string | null;
  totalContributions: number;
  currentStreak: number;
  longestStreak: number;
  rank: number;
  topSubjects: string[];
}

interface Props {
  data: CardData;
  theme?: "dark" | "light";
}

export function ShareableCard({ data, theme = "dark" }: Props) {
  const cardRef = useRef<HTMLDivElement>(null);

  const isDark = theme === "dark";

  const bg = isDark ? "#0f0f1a" : "#f8f9ff";
  const fg = isDark ? "#f0f0ff" : "#0f0f1a";
  const muted = isDark ? "#8888aa" : "#6666aa";
  const border = isDark ? "#2a2a44" : "#ddddf0";
  const primaryBg = isDark ? "rgba(120,80,255,0.15)" : "rgba(100,60,240,0.1)";
  const primary = "#7c50ff";

  return (
    <div
      ref={cardRef}
      style={{
        background: bg,
        border: `1.5px solid ${border}`,
        borderRadius: 20,
        padding: 32,
        width: 480,
        minHeight: 280,
        fontFamily: "system-ui, -apple-system, sans-serif",
        color: fg,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Background decoration */}
      <div style={{
        position: "absolute", top: -60, right: -60, width: 200, height: 200,
        background: `radial-gradient(circle, ${primary}22, transparent 70%)`,
        borderRadius: "50%", pointerEvents: "none",
      }} />

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 24 }}>
        {data.avatarUrl ? (
          <img src={data.avatarUrl} alt="avatar" style={{ width: 56, height: 56, borderRadius: "50%", border: `2px solid ${border}` }} />
        ) : (
          <div style={{ width: 56, height: 56, borderRadius: "50%", background: primaryBg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, border: `2px solid ${primary}33` }}>
            {data.displayName.charAt(0)}
          </div>
        )}
        <div>
          <div style={{ fontWeight: 700, fontSize: 20, lineHeight: 1.2 }}>{data.displayName}</div>
          <div style={{ color: muted, fontSize: 13, marginTop: 2 }}>@{data.username}</div>
          {(data.branch || data.year) && (
            <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
              {data.branch && (
                <span style={{ background: primaryBg, border: `1px solid ${primary}33`, color: primary, padding: "2px 8px", borderRadius: 99, fontSize: 11, fontWeight: 600 }}>
                  {data.branch}
                </span>
              )}
              {data.year && (
                <span style={{ background: isDark ? "#ffffff0d" : "#0000000d", border: `1px solid ${border}`, color: muted, padding: "2px 8px", borderRadius: 99, fontSize: 11 }}>
                  {data.year}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Stats grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 20 }}>
        {[
          { label: "Contributions", value: data.totalContributions.toLocaleString(), icon: "📦" },
          { label: "Current Streak", value: `${data.currentStreak}d 🔥`, icon: null },
          { label: "Campus Rank", value: `#${data.rank}`, icon: "🏆" },
        ].map((stat) => (
          <div key={stat.label} style={{ background: isDark ? "#ffffff08" : "#00000008", border: `1px solid ${border}`, borderRadius: 12, padding: "12px 14px", textAlign: "center" }}>
            <div style={{ fontWeight: 700, fontSize: 20, lineHeight: 1 }}>{stat.value}</div>
            <div style={{ color: muted, fontSize: 11, marginTop: 4 }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Top subjects */}
      {data.topSubjects.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 11, color: muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>
            Top Subjects
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {data.topSubjects.map((s) => (
              <span key={s} style={{ background: isDark ? "#ffffff0d" : "#00000008", border: `1px solid ${border}`, borderRadius: 8, padding: "3px 10px", fontSize: 12, color: fg }}>
                {s}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Footer */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 16, borderTop: `1px solid ${border}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{ width: 20, height: 20, background: primary, borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 11, fontWeight: 700 }}>M</div>
          <span style={{ fontWeight: 700, fontSize: 13, color: fg }}>MBM<span style={{ color: primary }}>OSC</span></span>
        </div>
        <div style={{ fontSize: 11, color: muted }}>
          {new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
        </div>
      </div>
    </div>
  );
}

interface DownloadProps {
  cardRef: React.RefObject<HTMLDivElement | null>;
  username: string;
}

export function useCardActions(cardRef: React.RefObject<HTMLDivElement | null>, username: string) {
  const { toast } = useToast();

  async function downloadCard() {
    if (!cardRef.current) return;
    try {
      const dataUrl = await toPng(cardRef.current, { pixelRatio: 2 });
      const link = document.createElement("a");
      link.download = `${username}-mbm-osc-card.png`;
      link.href = dataUrl;
      link.click();
      toast({ title: "Card downloaded!" });
    } catch {
      toast({ title: "Download failed", variant: "destructive" });
    }
  }

  async function copyCardLink() {
    const url = `${window.location.origin}/u/${username}?card=true`;
    try {
      await navigator.clipboard.writeText(url);
      toast({ title: "Link copied!", description: "Share it anywhere 🎉" });
    } catch {
      toast({ title: "Copy failed", variant: "destructive" });
    }
  }

  return { downloadCard, copyCardLink };
}
