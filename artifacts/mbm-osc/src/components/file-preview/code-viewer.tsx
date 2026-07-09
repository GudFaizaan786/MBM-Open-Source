import { useMemo } from "react";

interface CodeViewerProps {
  content: string;
  filename: string;
}

const LANG_MAP: Record<string, string> = {
  js: "javascript", jsx: "javascript", ts: "typescript", tsx: "typescript",
  py: "python", c: "c", cpp: "cpp", h: "c", java: "java", go: "go",
  rs: "rust", html: "html", css: "css", json: "json", yaml: "yaml", yml: "yaml",
  sql: "sql", sh: "bash", xml: "xml", toml: "toml", md: "markdown",
  txt: "text", csv: "text", env: "bash",
};

function getLanguage(filename: string): string {
  const ext = filename.split(".").pop()?.toLowerCase() ?? "";
  return LANG_MAP[ext] ?? "text";
}

export function CodeViewer({ content, filename }: CodeViewerProps) {
  const lang = getLanguage(filename);

  const lines = useMemo(() => content.split("\n"), [content]);

  return (
    <div className="relative rounded-lg border border-border bg-[#0d1117] overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-muted/30 text-xs text-muted-foreground">
        <span className="font-mono">{filename}</span>
        <span className="uppercase tracking-wide opacity-60">{lang}</span>
      </div>
      <div className="overflow-auto max-h-[520px]">
        <table className="w-full border-collapse text-xs font-mono">
          <tbody>
            {lines.map((line, i) => (
              <tr key={i} className="hover:bg-white/5 transition-colors">
                <td className="select-none text-right pr-4 pl-4 py-0.5 text-muted-foreground/40 w-12 border-r border-border/30 tabular-nums">
                  {i + 1}
                </td>
                <td className="pl-4 pr-4 py-0.5 text-[#e6edf3] whitespace-pre">
                  {line || "\u00A0"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
