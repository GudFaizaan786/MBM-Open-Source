import { useState } from "react";
import { useCreateGroup, getListGroupsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Copy, Check } from "lucide-react";

const BRANCHES = ["CSE", "IT", "ECE", "EE", "ME", "CE", "MIN", "PIE", "ARCH"];

interface CreateGroupDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultBranch?: string;
}

export function CreateGroupDialog({ open, onOpenChange, defaultBranch }: CreateGroupDialogProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [branch, setBranch] = useState(defaultBranch ?? "");
  const [semester, setSemester] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);
  const [createdInviteCode, setCreatedInviteCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const createGroup = useCreateGroup({
    mutation: {
      onSuccess: (data: any) => {
        queryClient.invalidateQueries({ queryKey: getListGroupsQueryKey() });
        if (data.inviteCode) {
          setCreatedInviteCode(data.inviteCode);
        } else {
          toast({ title: `Group "${data.name}" created!` });
          handleClose();
        }
      },
      onError: (err: any) => {
        toast({
          title: "Could not create group",
          description: err?.message || "Please try again.",
          variant: "destructive",
        });
      },
    },
  });

  const handleClose = () => {
    setName("");
    setDescription("");
    setBranch(defaultBranch ?? "");
    setSemester("");
    setIsPrivate(false);
    setCreatedInviteCode(null);
    setCopied(false);
    onOpenChange(false);
  };

  const handleSubmit = () => {
    if (!name.trim() || name.trim().length < 3) {
      toast({ title: "Group name must be at least 3 characters", variant: "destructive" });
      return;
    }
    createGroup.mutate({
      data: {
        name: name.trim(),
        description: description || undefined,
        branch: branch || undefined,
        semester: semester ? parseInt(semester) : undefined,
        isPrivate,
      },
    });
  };

  const copyCode = () => {
    if (createdInviteCode) {
      navigator.clipboard.writeText(createdInviteCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create Study Group</DialogTitle>
          <DialogDescription>
            Create a new study group for your branch or semester.
          </DialogDescription>
        </DialogHeader>

        {createdInviteCode ? (
          <div className="space-y-4 pt-2">
            <div className="bg-muted/30 border border-border rounded-lg p-4 text-center space-y-2">
              <p className="text-sm text-muted-foreground">Your private group was created! Share this invite code:</p>
              <p className="text-2xl font-mono font-bold tracking-widest text-primary">{createdInviteCode}</p>
            </div>
            <Button className="w-full gap-2" onClick={copyCode}>
              {copied ? <><Check className="h-4 w-4" /> Copied!</> : <><Copy className="h-4 w-4" /> Copy Invite Code</>}
            </Button>
            <Button variant="outline" className="w-full" onClick={handleClose}>Done</Button>
          </div>
        ) : (
          <div className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label>Group Name *</Label>
              <Input placeholder="e.g. CSE 5th Sem Study Circle" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Description</Label>
              <Input placeholder="What will this group focus on?" value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Branch</Label>
                <select
                  className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm"
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                >
                  <option value="">Any</option>
                  {BRANCHES.map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label>Semester</Label>
                <select
                  className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm"
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                >
                  <option value="">Any</option>
                  {[1,2,3,4,5,6,7,8].map((s) => <option key={s} value={s}>Semester {s}</option>)}
                </select>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Private Group</p>
                <p className="text-xs text-muted-foreground">Only members with invite code can join</p>
              </div>
              <Switch checked={isPrivate} onCheckedChange={setIsPrivate} />
            </div>
            <Button className="w-full" onClick={handleSubmit} disabled={createGroup.isPending}>
              {createGroup.isPending ? "Creating..." : "Create Group"}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
