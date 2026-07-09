import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ZoomIn, ZoomOut, RotateCcw, AlertTriangle } from "lucide-react";

interface ImageViewerProps {
  content: string;
  filename: string;
}

export function ImageViewer({ content, filename }: ImageViewerProps) {
  const [scale, setScale] = useState(1.0);
  const [error, setError] = useState(false);

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-3 text-muted-foreground">
        <AlertTriangle className="h-10 w-10 text-destructive" />
        <p className="text-sm font-medium">Could not load image.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-center gap-1">
        <Button variant="outline" size="icon" onClick={() => setScale((s) => Math.max(0.25, s - 0.25))} disabled={scale <= 0.25}>
          <ZoomOut className="h-4 w-4" />
        </Button>
        <span className="text-xs w-12 text-center">{Math.round(scale * 100)}%</span>
        <Button variant="outline" size="icon" onClick={() => setScale((s) => Math.min(3, s + 0.25))} disabled={scale >= 3}>
          <ZoomIn className="h-4 w-4" />
        </Button>
        <Button variant="outline" size="icon" onClick={() => setScale(1.0)}>
          <RotateCcw className="h-4 w-4" />
        </Button>
      </div>
      <div className="overflow-auto max-h-[560px] border border-border rounded-lg bg-muted/20 p-2 w-full flex justify-center">
        <img
          src={content}
          alt={filename}
          className="object-contain transition-transform duration-200"
          style={{ transform: `scale(${scale})`, transformOrigin: "top center" }}
          onError={() => setError(true)}
        />
      </div>
    </div>
  );
}
