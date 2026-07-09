import { useState } from "react";
import { useJoinGroup } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

interface JoinGroupDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groupId?: number;
  isPrivate?: boolean;
}

export function JoinGroupDialog({ open, onOpenChange, groupId, isPrivate }: JoinGroupDialogProps) {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [code, setCode] = useState("");
  const [targetGroupId, setTargetGroupId] = useState(groupId ? String(groupId) : "");

  const joinGroup = useJoinGroup({
    mutation: {
      onSuccess: (data: any) => {
        toast({ title: `Joined "${data.name}"!` });
        onOpenChange(false);
        setCode("");
        navigate(`/groups/${data.id}`);
      },
      onError: (err: any) => {
        toast({
          title: "Could not join group",
          description: err?.response?.data?.error || err?.message || "Invalid invite code or group not found.",
          variant: "destructive",
        });
      },
    },
  });

  const handleJoin = () => {
    const id = groupId ?? parseInt(targetGroupId);
    if (!id || isNaN(id)) {
      toast({ title: "Please enter a valid group ID", variant: "destructive" });
      return;
    }
    joinGroup.mutate({ id, data: { inviteCode: code || undefined } });
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { onOpenChange(v); if (!v) setCode(""); }}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Join a Group</DialogTitle>
          <DialogDescription>
            Enter the 8-character invite code to join a private group.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          {!groupId && (
            <div className="space-y-1.5">
              <Label>Group ID</Label>
              <Input
                placeholder="e.g. 42"
                type="number"
                value={targetGroupId}
                onChange={(e) => setTargetGroupId(e.target.value)}
              />
            </div>
          )}
          <div className="space-y-1.5">
            <Label>Invite Code {!isPrivate && <span className="text-muted-foreground text-xs">(only needed for private groups)</span>}</Label>
            <Input
              placeholder="e.g. ABC12345"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              maxLength={8}
              className="font-mono tracking-widest uppercase"
            />
          </div>
          <Button className="w-full" onClick={handleJoin} disabled={joinGroup.isPending}>
            {joinGroup.isPending ? "Joining..." : "Join Group"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
