import { AppLayout } from "@/components/layout/app-layout";
import {
  useGetRepo,
  useListFiles,
  useUploadFile,
  useStarRepo,
  useUnstarRepo,
  useGetMe,
  getGetRepoQueryKey,
  getListFilesQueryKey,
} from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RepoBadge } from "@/components/ui/repo-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";
import {
  FileText, FileCode, FileImage, File as FileIcon,
  Star, GitCommit, Upload, Clock, Lock, Globe,
  Download, ChevronRight, Eye,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useRef, useState, useCallback } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { ReactionBar } from "@/components/reaction-bar";
import { FilePreview } from "@/components/file-preview";
import { useQuery } from "@tanstack/react-query";

// ─── helpers ────────────────────────────────────────────────────────────────

function getFileIcon(name: string) {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  const code = ["js","ts","jsx","tsx","py","c","cpp","java","go","rs","html","css","json","yaml","yml","sh"];
  const img  = ["png","jpg","jpeg","gif","webp","svg","bmp"];
  if (ext === "pdf") return <FileText className="h-5 w-5 text-red-400" />;
  if (img.includes(ext))  return <FileImage className="h-5 w-5 text-blue-400" />;
  if (code.includes(ext)) return <FileCode className="h-5 w-5 text-green-400" />;
  if (["md","txt","doc","docx"].includes(ext)) return <FileText className="h-5 w-5 text-yellow-400" />;
  return <FileIcon className="h-5 w-5 text-muted-foreground" />;
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function isTextFile(name: string): boolean {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  return ["txt","md","js","ts","jsx","tsx","py","c","cpp","h","java","go","rs",
          "html","css","json","yaml","yml","sh","sql","xml","csv","toml","env"].includes(ext);
}

function readFileAsText(file: File): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result as string);
    r.onerror = rej;
    r.readAsText(file);
  });
}

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result as string);
    r.onerror = rej;
    r.readAsDataURL(file);
  });
}

async function fetchReactionSummary(repoId: number) {
  const res = await fetch(`/api/repos/${repoId}/reactions/summary`);
  if (!res.ok) return { helpful: 0, fire: 0, bookmark: 0, myReactions: [] };
  return res.json();
}

// ─── component ──────────────────────────────────────────────────────────────

export default function RepoDetail() {
  const { id } = useParams<{ id: string }>();
  const repoId = parseInt(id || "0", 10);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: me } = useGetMe();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: repo, isLoading: loadingRepo } = useGetRepo(repoId, { query: { enabled: !!repoId } as any });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: files, isLoading: loadingFiles } = useListFiles(repoId, { query: { enabled: !!repoId } as any });

  // Reaction summary — fetched from a lightweight endpoint
  const { data: reactionSummary } = useQuery({
    queryKey: ["reactions", repoId],
    queryFn: () => fetchReactionSummary(repoId),
    enabled: !!repoId,
  });

  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [overrideName, setOverrideName] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // File preview state
  const [previewFile, setPreviewFile] = useState<typeof files extends Array<infer T> ? T : any | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const uploadFile = useUploadFile({
    mutation: {
      onSuccess: () => {
        setIsUploadOpen(false);
        setSelectedFile(null);
        setOverrideName("");
        toast({ title: "File committed successfully" });
        queryClient.invalidateQueries({ queryKey: getListFilesQueryKey(repoId) });
        queryClient.invalidateQueries({ queryKey: getGetRepoQueryKey(repoId) });
      },
      onError: (err: any) => {
        toast({
          title: "Upload failed",
          description: err?.message || "Please try again.",
          variant: "destructive",
        });
      },
    },
  });

  const starMutation = useStarRepo({
    mutation: {
      onMutate: async () => {
        await queryClient.cancelQueries({ queryKey: getGetRepoQueryKey(repoId) });
        const previous = queryClient.getQueryData(getGetRepoQueryKey(repoId));
        queryClient.setQueryData(getGetRepoQueryKey(repoId), (old: any) => ({
          ...old,
          isStarredByMe: true,
          starCount: (old?.starCount ?? 0) + 1,
        }));
        return { previous };
      },
      onError: (_err: any, _vars: any, context: any) => {
        queryClient.setQueryData(getGetRepoQueryKey(repoId), context?.previous);
      },
      onSettled: () => {
        queryClient.invalidateQueries({ queryKey: getGetRepoQueryKey(repoId) });
      },
    },
  });
  const unstarMutation = useUnstarRepo({
    mutation: {
      onMutate: async () => {
        await queryClient.cancelQueries({ queryKey: getGetRepoQueryKey(repoId) });
        const previous = queryClient.getQueryData(getGetRepoQueryKey(repoId));
        queryClient.setQueryData(getGetRepoQueryKey(repoId), (old: any) => ({
          ...old,
          isStarredByMe: false,
          starCount: Math.max((old?.starCount ?? 1) - 1, 0),
        }));
        return { previous };
      },
      onError: (_err: any, _vars: any, context: any) => {
        queryClient.setQueryData(getGetRepoQueryKey(repoId), context?.previous);
      },
      onSettled: () => {
        queryClient.invalidateQueries({ queryKey: getGetRepoQueryKey(repoId) });
      },
    },
  });

  const handleToggleStar = () => {
    if (!me) { toast({ title: "Sign in to star repositories", variant: "destructive" }); return; }
    if (repo?.isStarredByMe) unstarMutation.mutate({ id: repoId });
    else starMutation.mutate({ id: repoId });
  };

  const applyFile = (file: File) => {
    setSelectedFile(file);
    setOverrideName(file.name);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) applyFile(file);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) applyFile(file);
  }, []);

  const handleCommit = async () => {
    const name = overrideName.trim();
    if (!name) { toast({ title: "File name is required", variant: "destructive" }); return; }
    if (!selectedFile) { toast({ title: "No file selected", variant: "destructive" }); return; }

    let content: string;
    try {
      content = isTextFile(name)
        ? await readFileAsText(selectedFile)
        : await readFileAsBase64(selectedFile);
    } catch {
      toast({ title: "Could not read file", variant: "destructive" });
      return;
    }

    uploadFile.mutate({ id: repoId, data: { name, content } });
  };

  const handleDownload = (file: { name: string; content?: string | null }) => {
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
  };

  const handlePreview = (file: any) => {
    setPreviewFile(file);
    setIsPreviewOpen(true);
  };

  // ── loading / error states ────────────────────────────────────────────────

  if (loadingRepo) {
    return (
      <AppLayout>
        <div className="space-y-6 max-w-5xl mx-auto">
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </AppLayout>
    );
  }

  if (!repo) {
    return (
      <AppLayout>
        <div className="text-center py-20 space-y-2">
          <p className="text-xl font-semibold">Repository not found</p>
          <p className="text-muted-foreground">It may have been deleted or made private.</p>
        </div>
      </AppLayout>
    );
  }

  const starPending = starMutation.isPending || unstarMutation.isPending;

  // ── main render ───────────────────────────────────────────────────────────

  return (
    <AppLayout>
      <div className="space-y-6 max-w-5xl mx-auto">

        {/* Header */}
        <div className="flex flex-col gap-4 border-b border-border pb-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-2 flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xl sm:text-2xl font-bold tracking-tight">
                <Link href={`/u/${repo.ownerUsername}`} className="text-primary hover:underline truncate">
                  {repo.ownerUsername}
                </Link>
                <span className="text-muted-foreground font-light">/</span>
                <span className="truncate">{repo.name}</span>
                <RepoBadge type={repo.type} />
              </div>
              {repo.description && (
                <p className="text-muted-foreground">{repo.description}</p>
              )}
              <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <Avatar className="h-5 w-5">
                    <AvatarImage src={repo.ownerAvatarUrl || undefined} />
                    <AvatarFallback>{repo.ownerDisplayName.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <span>{repo.ownerDisplayName}</span>
                </div>
                {repo.subject && (
                  <Badge variant="secondary" className="font-mono text-xs">{repo.subject}</Badge>
                )}
                <div className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  Updated {formatDistanceToNow(new Date(repo.updatedAt), { addSuffix: true })}
                </div>
                <div className="flex items-center gap-1">
                  {repo.isPublic ? <Globe className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                  {repo.isPublic ? "Public" : "Private"}
                </div>
              </div>
            </div>

            {/* Star button */}
            <div className="flex items-center gap-3 shrink-0">
              <div className="flex items-center divide-x divide-border border border-border rounded-md overflow-hidden">
                <Button
                  variant="ghost"
                  className={`rounded-none h-9 px-3 gap-2 transition-colors ${
                    repo.isStarredByMe ? "text-yellow-500" : ""
                  }`}
                  onClick={handleToggleStar}
                  disabled={starPending}
                >
                  <Star className={`h-4 w-4 ${repo.isStarredByMe ? "fill-yellow-500" : ""}`} />
                  {repo.isStarredByMe ? "Starred" : "Star"}
                </Button>
                <div className="h-9 px-3 flex items-center justify-center font-semibold text-sm bg-muted/30 min-w-[2.5rem]">
                  {repo.starCount}
                </div>
              </div>
            </div>
          </div>

          {/* Tags */}
          {repo.tags && repo.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {repo.tags.map(tag => (
                <span
                  key={tag}
                  className="px-2.5 py-0.5 bg-primary/10 text-primary rounded-full text-xs font-medium"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Reactions */}
          {me && reactionSummary && (
            <ReactionBar
              repoId={repoId}
              summary={reactionSummary}
              className="mt-1"
            />
          )}
        </div>

        {/* Content */}
        <div className="grid lg:grid-cols-4 gap-6">

          {/* Files list */}
          <div className="lg:col-span-3">
            <Card className="border-border bg-card">
              <CardHeader className="flex flex-row items-center justify-between py-3 px-4 border-b border-border bg-muted/30">
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Files
                  {files && files.length > 0 && (
                    <span className="text-muted-foreground font-normal text-sm">({files.length})</span>
                  )}
                </CardTitle>

                {/* Upload dialog */}
                <Dialog open={isUploadOpen} onOpenChange={(open) => {
                  setIsUploadOpen(open);
                  if (!open) { setSelectedFile(null); setOverrideName(""); }
                }}>
                  <DialogTrigger asChild>
                    <Button size="sm" className="gap-2 h-8">
                      <Upload className="h-3.5 w-3.5" />
                      Add file
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                      <DialogTitle>Upload file</DialogTitle>
                      <DialogDescription>
                        Upload any file — PDFs, notes, code, images. Binary files are stored as base64.
                      </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 pt-2">
                      {/* Drop zone */}
                      <div
                        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                        onDragLeave={() => setDragging(false)}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                        className={`relative border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                          dragging
                            ? "border-primary bg-primary/5"
                            : selectedFile
                            ? "border-primary/50 bg-primary/5"
                            : "border-border hover:border-primary/50 hover:bg-muted/50"
                        }`}
                      >
                        <input
                          ref={fileInputRef}
                          type="file"
                          className="hidden"
                          onChange={handleFileInput}
                        />
                        {selectedFile ? (
                          <div className="flex flex-col items-center gap-2">
                            {getFileIcon(selectedFile.name)}
                            <p className="font-medium text-sm">{selectedFile.name}</p>
                            <p className="text-xs text-muted-foreground">{formatBytes(selectedFile.size)}</p>
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); setSelectedFile(null); setOverrideName(""); }}
                              className="text-xs text-destructive hover:underline mt-1"
                            >
                              Remove
                            </button>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center gap-2 text-muted-foreground">
                            <Upload className="h-8 w-8 mb-1 opacity-50" />
                            <p className="text-sm font-medium">Drag & drop or click to browse</p>
                            <p className="text-xs">PDF, DOCX, images, code files, and more</p>
                          </div>
                        )}
                      </div>

                      {/* File name override */}
                      <div className="space-y-1.5">
                        <label className="text-sm font-medium">File name</label>
                        <Input
                          placeholder="e.g. notes_chapter1.pdf"
                          value={overrideName}
                          onChange={(e) => setOverrideName(e.target.value)}
                        />
                        <p className="text-xs text-muted-foreground">You can rename the file before committing.</p>
                      </div>

                      <Button
                        className="w-full gap-2"
                        onClick={handleCommit}
                        disabled={!selectedFile || uploadFile.isPending}
                      >
                        {uploadFile.isPending ? (
                          <>Committing...</>
                        ) : (
                          <>
                            <GitCommit className="h-4 w-4" />
                            Commit file
                          </>
                        )}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardHeader>

              <CardContent className="p-0">
                {loadingFiles ? (
                  <div className="p-4 space-y-3">
                    {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
                  </div>
                ) : files && files.length > 0 ? (
                  <div className="divide-y divide-border">
                    {files.map((file) => (
                      <div
                        key={file.id}
                        className="flex items-center justify-between px-4 py-3 hover:bg-muted/40 transition-colors group"
                      >
                        <button
                          className="flex items-center gap-3 min-w-0 flex-1 text-left"
                          onClick={() => handlePreview(file)}
                        >
                          {getFileIcon(file.name)}
                          <span className="font-medium text-sm truncate hover:text-primary transition-colors">{file.name}</span>
                        </button>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground shrink-0 ml-4">
                          <span className="hidden sm:block">
                            {formatDistanceToNow(new Date(file.createdAt), { addSuffix: true })}
                          </span>
                          <span className="w-14 text-right">{formatBytes(file.size)}</span>
                          <button
                            onClick={() => handlePreview(file)}
                            className="opacity-0 group-hover:opacity-100 transition-opacity hover:text-primary"
                            title="Preview"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDownload(file)}
                            className="opacity-0 group-hover:opacity-100 transition-opacity hover:text-primary"
                            title="Download"
                          >
                            <Download className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-16 space-y-3">
                    <FileText className="h-12 w-12 text-muted-foreground/40 mx-auto" />
                    <p className="text-muted-foreground font-medium">This repository is empty</p>
                    <p className="text-sm text-muted-foreground">
                      Be the first to upload a file — notes, PDFs, code, anything helps!
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-2"
                      onClick={() => setIsUploadOpen(true)}
                    >
                      <Upload className="h-3.5 w-3.5" />
                      Upload the first file
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <Card className="border-border bg-card">
              <CardHeader className="py-3 px-4 border-b border-border">
                <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  About
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Star className="h-4 w-4" />
                    Stars
                  </div>
                  <span className="font-semibold">{repo.starCount}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <GitCommit className="h-4 w-4" />
                    Contributions
                  </div>
                  <span className="font-semibold">{repo.contributionCount}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <FileText className="h-4 w-4" />
                    Files
                  </div>
                  <span className="font-semibold">{files?.length ?? "—"}</span>
                </div>
                <div className="pt-2 border-t border-border">
                  <Link href={`/u/${repo.ownerUsername}`}>
                    <div className="flex items-center gap-2 hover:text-primary transition-colors cursor-pointer">
                      <Avatar className="h-6 w-6">
                        <AvatarImage src={repo.ownerAvatarUrl || undefined} />
                        <AvatarFallback>{repo.ownerDisplayName.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <span className="text-sm font-medium">{repo.ownerDisplayName}</span>
                      <ChevronRight className="h-3.5 w-3.5 text-muted-foreground ml-auto" />
                    </div>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* File Preview Dialog */}
      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              {previewFile && getFileIcon(previewFile.name)}
              {previewFile?.name}
            </DialogTitle>
          </DialogHeader>
          {previewFile && <FilePreview file={previewFile} />}
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
