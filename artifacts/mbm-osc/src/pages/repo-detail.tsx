import { AppLayout } from "@/components/layout/app-layout";
import { 
  useGetRepo, 
  useListFiles, 
  useUploadFile, 
  useCreateContribution,
  getGetRepoQueryKey,
  getListFilesQueryKey
} from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RepoBadge } from "@/components/ui/repo-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { formatDistanceToNow } from "date-fns";
import { FileText, Star, GitCommit, Upload, Clock, Trash2, Edit2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function RepoDetail() {
  const { id } = useParams<{ id: string }>();
  const repoId = parseInt(id || "0", 10);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: repo, isLoading: loadingRepo } = useGetRepo(repoId, { query: { enabled: !!repoId }});
  const { data: files, isLoading: loadingFiles } = useListFiles(repoId, { query: { enabled: !!repoId }});
  
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [fileName, setFileName] = useState("");
  const [fileContent, setFileContent] = useState("");

  const uploadFile = useUploadFile({
    mutation: {
      onSuccess: () => {
        setIsUploadOpen(false);
        setFileName("");
        setFileContent("");
        toast({ title: "File uploaded successfully" });
        queryClient.invalidateQueries({ queryKey: getListFilesQueryKey(repoId) });
        queryClient.invalidateQueries({ queryKey: getGetRepoQueryKey(repoId) });
        
        // Log contribution
        createContribution.mutate({ data: { repoId }});
      },
      onError: () => {
        toast({ title: "Failed to upload file", variant: "destructive" });
      }
    }
  });

  const createContribution = useCreateContribution();

  const handleUpload = () => {
    if (!fileName.trim() || !fileContent.trim()) {
      toast({ title: "Name and content are required", variant: "destructive" });
      return;
    }
    uploadFile.mutate({
      data: { name: fileName, content: fileContent }
    });
  };

  if (loadingRepo) {
    return (
      <AppLayout>
        <div className="space-y-6">
          <Skeleton className="h-12 w-1/2" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </AppLayout>
    );
  }

  if (!repo) {
    return (
      <AppLayout>
        <div className="text-center py-20">Repository not found</div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-border pb-6">
          <div className="space-y-2 flex-1">
            <div className="flex items-center gap-3 text-2xl font-bold tracking-tight">
              <Link href={`/u/${repo.ownerUsername}`} className="text-primary hover:underline">
                {repo.ownerUsername}
              </Link>
              <span className="text-muted-foreground font-light">/</span>
              <span>{repo.name}</span>
              <RepoBadge type={repo.type} />
            </div>
            {repo.description && (
              <p className="text-muted-foreground text-lg">{repo.description}</p>
            )}
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground pt-2">
              <div className="flex items-center gap-2">
                <Avatar className="h-6 w-6">
                  <AvatarImage src={repo.ownerAvatarUrl || undefined} />
                  <AvatarFallback>{repo.ownerDisplayName.charAt(0)}</AvatarFallback>
                </Avatar>
                <span>{repo.ownerDisplayName}</span>
              </div>
              {repo.subject && (
                <div className="flex items-center gap-1 font-mono bg-muted px-2 py-0.5 rounded">
                  {repo.subject}
                </div>
              )}
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                Updated {formatDistanceToNow(new Date(repo.updatedAt), { addSuffix: true })}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center divide-x divide-border border border-border rounded-md bg-card overflow-hidden">
              <Button variant="ghost" className="rounded-none h-9 px-3 gap-2">
                <Star className={`h-4 w-4 ${repo.isStarredByMe ? 'fill-yellow-500 text-yellow-500' : ''}`} />
                {repo.isStarredByMe ? 'Starred' : 'Star'}
              </Button>
              <div className="h-9 px-3 flex items-center justify-center font-medium bg-muted/30">
                {repo.starCount}
              </div>
            </div>
          </div>
        </div>

        {repo.tags && repo.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {repo.tags.map(tag => (
              <span key={tag} className="px-2.5 py-0.5 bg-primary/10 text-primary rounded-full text-xs font-medium">
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className="grid md:grid-cols-4 gap-6">
          <div className="md:col-span-3 space-y-6">
            <Card className="border-border bg-card">
              <CardHeader className="flex flex-row items-center justify-between py-4 border-b border-border bg-muted/30">
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Files
                </CardTitle>
                <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm" className="gap-2">
                      <Upload className="h-4 w-4" />
                      Add file
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>Upload new file</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 pt-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium">File name</label>
                        <Input 
                          placeholder="e.g. main.cpp or notes.md" 
                          value={fileName}
                          onChange={(e) => setFileName(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Content</label>
                        <Textarea 
                          placeholder="Paste file content here..." 
                          className="min-h-[200px] font-mono text-sm"
                          value={fileContent}
                          onChange={(e) => setFileContent(e.target.value)}
                        />
                      </div>
                      <Button className="w-full" onClick={handleUpload} disabled={uploadFile.isPending}>
                        {uploadFile.isPending ? "Uploading..." : "Commit file"}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent className="p-0">
                {loadingFiles ? (
                  <div className="p-4 space-y-3">
                    {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-8 w-full" />)}
                  </div>
                ) : files && files.length > 0 ? (
                  <div className="divide-y divide-border">
                    {files.map((file) => (
                      <div key={file.id} className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors group">
                        <div className="flex items-center gap-3">
                          <FileText className="h-5 w-5 text-muted-foreground" />
                          <span className="font-medium text-sm">{file.name}</span>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span>{formatDistanceToNow(new Date(file.createdAt), { addSuffix: true })}</span>
                          <span className="w-16 text-right">{(file.size / 1024).toFixed(1)} KB</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    This repository is empty. Be the first to upload a file!
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="border-border bg-card">
              <CardHeader className="py-4">
                <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">About</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between border-b border-border pb-3">
                  <div className="flex items-center gap-2 text-sm">
                    <Star className="h-4 w-4" /> Stars
                  </div>
                  <span className="font-semibold">{repo.starCount}</span>
                </div>
                <div className="flex items-center justify-between border-b border-border pb-3">
                  <div className="flex items-center gap-2 text-sm">
                    <GitCommit className="h-4 w-4" /> Contributions
                  </div>
                  <span className="font-semibold">{repo.contributionCount}</span>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <div className="text-sm text-muted-foreground">Visibility</div>
                  <span className="text-sm font-medium">{repo.isPublic ? "Public" : "Private"}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
