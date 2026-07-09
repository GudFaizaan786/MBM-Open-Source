import { PdfViewer } from "./pdf-viewer";
import { MarkdownViewer } from "./markdown-viewer";
import { CodeViewer } from "./code-viewer";
import { ImageViewer } from "./image-viewer";
import { Button } from "@/components/ui/button";
import { Download, FileQuestion } from "lucide-react";

interface RepoFile {
  id: number;
  name: string;
  content?: string | null;
  size: number;
  createdAt: string;
}

interface FilePreviewProps {
  file: RepoFile;
}

const CODE_EXTS = new Set(["js","ts","jsx","tsx","py","c","cpp","h","java","go","rs","html","css","json","yaml","yml","sql","sh","xml","toml","csv","env","txt","md"]);
const IMAGE_EXTS = new Set(["png","jpg","jpeg","gif","webp","svg","bmp"]);

function getExt(name: string): string {
  return name.split(".").pop()?.toLowerCase() ?? "";
}

function getViewerType(name: string): "pdf" | "markdown" | "code" | "image" | "download" {
  const ext = getExt(name);
  if (ext === "pdf") return "pdf";
  if (IMAGE_EXTS.has(ext)) return "image";
  if (ext === "md") return "markdown";
  if (CODE_EXTS.has(ext)) return "code";
  return "download";
}

function handleDownload(file: RepoFile) {
  if (!file.content) return;
  const isBase64 = file.content.startsWith("data:");
  if (isBase64) {
    const a = document.createElement("a");
    a.href = file.content;
    a.download = file.name;
    a.click();
  } else {
    const blob = new Blob([file.content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name;
    a.click();
    URL.revokeObjectURL(url);
  }
}

export function FilePreview({ file }: FilePreviewProps) {
  const content = file.content ?? "";
  const viewerType = getViewerType(file.name);

  if (!content) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-3 text-muted-foreground">
        <FileQuestion className="h-10 w-10 opacity-40" />
        <p className="text-sm">No content available for this file.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-mono text-muted-foreground truncate">{file.name}</p>
        <Button variant="outline" size="sm" className="gap-2 shrink-0" onClick={() => handleDownload(file)}>
          <Download className="h-3.5 w-3.5" />
          Download
        </Button>
      </div>

      {viewerType === "pdf" && <PdfViewer content={content} />}
      {viewerType === "markdown" && <MarkdownViewer content={content} />}
      {viewerType === "code" && <CodeViewer content={content} filename={file.name} />}
      {viewerType === "image" && <ImageViewer content={content} filename={file.name} />}
      {viewerType === "download" && (
        <div className="flex flex-col items-center justify-center py-16 gap-3 text-muted-foreground border border-border rounded-lg bg-muted/10">
          <FileQuestion className="h-10 w-10 opacity-40" />
          <p className="text-sm font-medium">Preview not available for this file type.</p>
          <Button variant="outline" size="sm" className="gap-2 mt-2" onClick={() => handleDownload(file)}>
            <Download className="h-3.5 w-3.5" />
            Download file
          </Button>
        </div>
      )}
    </div>
  );
}
