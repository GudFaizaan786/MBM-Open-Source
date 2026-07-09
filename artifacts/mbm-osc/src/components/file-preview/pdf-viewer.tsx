import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, RotateCcw, AlertTriangle } from "lucide-react";

declare global {
  interface Window {
    pdfjsLib: any;
  }
}

interface PdfViewerProps {
  content: string;
}

export function PdfViewer({ content }: PdfViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [pageNum, setPageNum] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [scale, setScale] = useState(1.0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const renderTaskRef = useRef<any>(null);

  useEffect(() => {
    const loadPdf = async () => {
      try {
        setLoading(true);
        setError(null);

        if (!window.pdfjsLib) {
          setError("PDF viewer not available.");
          setLoading(false);
          return;
        }

        window.pdfjsLib.GlobalWorkerOptions.workerSrc =
          "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

        let data: Uint8Array;
        if (content.startsWith("data:application/pdf;base64,")) {
          const base64 = content.split(",")[1];
          const binary = atob(base64);
          data = new Uint8Array(binary.length);
          for (let i = 0; i < binary.length; i++) data[i] = binary.charCodeAt(i);
        } else if (content.startsWith("data:")) {
          const base64 = content.split(",")[1];
          const binary = atob(base64);
          data = new Uint8Array(binary.length);
          for (let i = 0; i < binary.length; i++) data[i] = binary.charCodeAt(i);
        } else {
          const encoder = new TextEncoder();
          data = encoder.encode(content);
        }

        const pdf = await window.pdfjsLib.getDocument({ data }).promise;
        setPdfDoc(pdf);
        setNumPages(pdf.numPages);
        setPageNum(1);
      } catch (err) {
        setError("Could not render PDF. The file may be corrupted or inaccessible.");
      } finally {
        setLoading(false);
      }
    };
    loadPdf();
  }, [content]);

  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return;
    const renderPage = async () => {
      try {
        if (renderTaskRef.current) {
          renderTaskRef.current.cancel();
        }
        const page = await pdfDoc.getPage(pageNum);
        const viewport = page.getViewport({ scale });
        const canvas = canvasRef.current!;
        const ctx = canvas.getContext("2d")!;
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const task = page.render({ canvasContext: ctx, viewport });
        renderTaskRef.current = task;
        await task.promise;
      } catch (err: any) {
        if (err?.name !== "RenderingCancelledException") {
          setError("Failed to render page.");
        }
      }
    };
    renderPage();
  }, [pdfDoc, pageNum, scale]);

  const scales = [0.5, 0.75, 1.0, 1.25, 1.5];

  if (loading) {
    return (
      <div className="space-y-3 p-4">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-[500px] w-full" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-3 text-muted-foreground">
        <AlertTriangle className="h-10 w-10 text-destructive" />
        <p className="text-sm font-medium">{error}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-center gap-2 flex-wrap justify-center">
        <Button variant="outline" size="icon" onClick={() => setPageNum((p) => Math.max(1, p - 1))} disabled={pageNum <= 1}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="text-sm text-muted-foreground">
          Page {pageNum} of {numPages}
        </span>
        <Button variant="outline" size="icon" onClick={() => setPageNum((p) => Math.min(numPages, p + 1))} disabled={pageNum >= numPages}>
          <ChevronRight className="h-4 w-4" />
        </Button>
        <div className="flex items-center gap-1 ml-2">
          <Button variant="outline" size="icon" onClick={() => setScale((s) => Math.max(0.5, s - 0.25))} disabled={scale <= 0.5}>
            <ZoomOut className="h-4 w-4" />
          </Button>
          <span className="text-xs w-12 text-center">{Math.round(scale * 100)}%</span>
          <Button variant="outline" size="icon" onClick={() => setScale((s) => Math.min(1.5, s + 0.25))} disabled={scale >= 1.5}>
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={() => setScale(1.0)}>
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <div className="border border-border rounded-md overflow-auto max-h-[600px] bg-muted/20 p-2">
        <canvas ref={canvasRef} className="shadow-sm" />
      </div>
    </div>
  );
}
