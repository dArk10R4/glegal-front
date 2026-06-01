"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Users, UserPlus, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionHeader } from "@/components/shared/section-header";
import { EmptyState } from "@/components/shared/empty-state";
import { FadeIn } from "@/components/motion/fade-in";

import { firmsApi } from "@/lib/api/firms";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { extractErrorMessage } from "@/lib/utils";
import { FirmMemberRole } from "@/types";
import type { Lawyer } from "@/types";

const roleColors: Record<string, string> = {
  ADMIN: "bg-gold/15 text-gold-foreground border-gold/30",
  SENIOR_LAWYER: "bg-primary/10 text-primary border-primary/20",
  ASSOCIATE: "bg-muted text-muted-foreground border-border",
};

export default function FirmMembersPage() {
  const { t } = useDictionary();
  const queryClient = useQueryClient();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<FirmMemberRole>(FirmMemberRole.ASSOCIATE);
  const [inviting, setInviting] = useState(false);

  const { data, isLoading } = useQuery({ queryKey: ["firm-members"], queryFn: () => firmsApi.getMembers() });
  const members: Lawyer[] = (data?.data as Lawyer[]) ?? [];

  const removeMutation = useMutation({
    mutationFn: (id: string) => firmsApi.removeMember(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["firm-members"] }); toast.success("Member removed"); },
    onError: (e) => toast.error(extractErrorMessage(e)),
  });

  const roleMutation = useMutation({
    mutationFn: ({ id, role }: { id: string; role: FirmMemberRole }) => firmsApi.updateMemberRole(id, role),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["firm-members"] }); toast.success("Role updated"); },
    onError: (e) => toast.error(extractErrorMessage(e)),
  });

  async function handleInvite() {
    if (!inviteEmail) return;
    setInviting(true);
    try {
      await firmsApi.inviteMember(inviteEmail, inviteRole);
      queryClient.invalidateQueries({ queryKey: ["firm-members"] });
      setInviteOpen(false); setInviteEmail(""); setInviteRole(FirmMemberRole.ASSOCIATE);
      toast.success("Invitation sent");
    } catch (e) { toast.error(extractErrorMessage(e)); }
    setInviting(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <SectionHeader title={t("firm.members")} centered={false} className="mb-0" />
        <Button onClick={() => setInviteOpen(true)}>
          <UserPlus className="mr-2 h-4 w-4" /> Invite
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
      ) : members.length === 0 ? (
        <EmptyState icon={Users} title="No team members" action={<Button onClick={() => setInviteOpen(true)}><UserPlus className="mr-2 h-4 w-4" /> Invite</Button>} />
      ) : (
        <div className="space-y-3">
          {members.map((member, i) => (
            <FadeIn key={member.id} delay={i * 0.03}>
              <Card>
                <CardContent className="flex items-center gap-4 p-4">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback>{(member.user?.name || "?").charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium">{member.user?.name}</p>
                    <p className="text-sm text-muted-foreground">{member.user?.email}</p>
                  </div>
                  <Select
                    value={member.firmMemberRole || FirmMemberRole.ASSOCIATE}
                    onValueChange={(v) => { if (v) roleMutation.mutate({ id: member.id, role: v as FirmMemberRole }); }}
                  >
                    <SelectTrigger className="w-40">
                      <Badge variant="outline" className={roleColors[member.firmMemberRole || "ASSOCIATE"]}>
                        {member.firmMemberRole || "ASSOCIATE"}
                      </Badge>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ADMIN">Admin</SelectItem>
                      <SelectItem value="SENIOR_LAWYER">Senior Lawyer</SelectItem>
                      <SelectItem value="ASSOCIATE">Associate</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button variant="ghost" size="icon-sm" className="text-destructive" onClick={() => removeMutation.mutate(member.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            </FadeIn>
          ))}
        </div>
      )}

      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Invite Team Member</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>Email</Label><Input type="email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} placeholder="lawyer@example.com" /></div>
            <div className="space-y-2">
              <Label>Role</Label>
              <Select value={inviteRole} onValueChange={(v) => { if (v) setInviteRole(v as FirmMemberRole); }}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ADMIN">Admin</SelectItem>
                  <SelectItem value="SENIOR_LAWYER">Senior Lawyer</SelectItem>
                  <SelectItem value="ASSOCIATE">Associate</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button className="w-full" onClick={handleInvite} disabled={!inviteEmail || inviting}>
              {inviting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Send Invite
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
