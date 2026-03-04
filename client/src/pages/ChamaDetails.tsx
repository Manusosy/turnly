import { useParams, useRoute } from "wouter";
import { useChama, useContribute, useJoinChama } from "@/hooks/use-chamas";
import { useAuth } from "@/hooks/use-auth";
import { useProfile } from "@/hooks/use-profiles";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { Loader2, DollarSign, Users, Calendar, ArrowRight, Share2, ShieldCheck, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { RotationBoard } from "@/components/RotationBoard";
import { MemberWithUser } from "@shared/schema";
import { InviteMemberDialog } from "@/components/InviteMemberDialog";
import { ChamaControls } from "@/components/ChamaControls";
import { ContributionReceiptDialog } from "@/components/ContributionReceiptDialog";
import { MemberRoleManager } from "@/components/MemberRoleManager";
import { InviteLinkGenerator } from "@/components/InviteLinkGenerator";

export default function ChamaDetails() {
  const { id } = useParams();
  const chamaId = parseInt(id || "0");
  const { user } = useAuth();
  const { data: profile } = useProfile();
  const { data: chama, isLoading, error } = useChama(chamaId);
  const joinChama = useJoinChama();
  const contribute = useContribute();
  const { toast } = useToast();

  const [payAmount, setPayAmount] = useState<string>("");
  const [isPayDialogOpen, setIsPayDialogOpen] = useState(false);
  const [isReceiptDialogOpen, setIsReceiptDialogOpen] = useState(false);
  const [lastContribution, setLastContribution] = useState<any>(null);

  if (isLoading) {
    return <div className="container p-8"><Skeleton className="h-64 w-full rounded-2xl" /></div>;
  }

  if (error || !chama) {
    return <div className="container p-8 text-center text-destructive">Chama not found</div>;
  }

  const isMember = chama.members.some(m => m.user.id === user?.id);
  const isOwner = chama.ownerId === user?.id;
  const currentMember = chama.members.find(m => m.user.id === user?.id);
  const isChairperson = currentMember?.role === 'chairperson';
  const isTreasurer = currentMember?.role === 'treasurer';

  async function handleJoin() {
    try {
      await joinChama.mutateAsync(chamaId);
      toast({ title: "Joined!", description: `You are now a member of ${chama?.name}` });
    } catch (err) {
      toast({ title: "Error", description: (err as Error).message, variant: "destructive" });
    }
  }

  async function handleContribute() {
    if (!profile?.phoneNumber) {
      toast({ title: "Phone Required", description: "Please update your profile with a phone number first.", variant: "destructive" });
      return;
    }

    try {
      const amount = payAmount ? parseInt(payAmount) : chama?.amount || 0;
      const result = await contribute.mutateAsync({
        chamaId,
        amount,
        phoneNumber: profile.phoneNumber
      });

      toast({ title: "Success", description: "Payment request sent to your phone (STK Push simulated)." });
      setIsPayDialogOpen(false);

      // Show receipt dialog
      if (result.contribution) {
        setLastContribution(result.contribution);
        setIsReceiptDialogOpen(true);
      }
    } catch (err) {
      toast({ title: "Payment Failed", description: (err as Error).message, variant: "destructive" });
    }
  }

  return (
    <div className="container max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-3xl bg-primary text-primary-foreground p-8 md:p-12 shadow-2xl shadow-primary/20">
        <div className="absolute top-0 right-0 -mt-16 -mr-16 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute bottom-0 left-0 -mb-16 -ml-16 h-64 w-64 rounded-full bg-white/10 blur-3xl" />

        <div className="relative z-10 flex flex-col md:flex-row justify-between gap-6">
          <div className="space-y-4 max-w-2xl">
            <div className="flex items-center gap-3">
              <Badge variant="secondary" className="bg-white/20 hover:bg-white/30 text-white border-0">
                {chama.status}
              </Badge>
              <Badge variant="outline" className="text-white border-white/30 capitalize">
                {chama.frequency}
              </Badge>
            </div>
            <h1 className="text-4xl md:text-5xl font-display font-bold tracking-tight">
              {chama.name}
            </h1>
            <p className="text-primary-foreground/80 text-lg leading-relaxed max-w-xl">
              {chama.description}
            </p>

            <div className="flex flex-wrap gap-6 pt-4 text-sm font-medium text-primary-foreground/90">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-white/10">
                  <DollarSign className="h-5 w-5" />
                </div>
                <div>
                  <div className="opacity-70 text-xs uppercase tracking-wider">Contribution</div>
                  <div className="text-lg">KES {chama.amount.toLocaleString()}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-white/10">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <div className="opacity-70 text-xs uppercase tracking-wider">Members</div>
                  <div className="text-lg">{chama.members.length} / {chama.maxMembers}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-white/10">
                  <Calendar className="h-5 w-5" />
                </div>
                <div>
                  <div className="opacity-70 text-xs uppercase tracking-wider">Cycle</div>
                  <div className="text-lg">0 / {chama.durationCycles}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4 min-w-[200px] justify-center">
            {isMember ? (
              <Dialog open={isPayDialogOpen} onOpenChange={setIsPayDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="lg" className="w-full bg-white text-primary hover:bg-white/90 shadow-lg font-bold text-lg h-14">
                    <DollarSign className="mr-2 h-5 w-5" /> Contribute
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Make Contribution</DialogTitle>
                    <DialogDescription>
                      This will simulate an M-Pesa STK push to {profile?.phoneNumber}.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="py-4 space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Amount (KES)</label>
                      <Input
                        type="number"
                        defaultValue={chama.amount}
                        onChange={(e) => setPayAmount(e.target.value)}
                        placeholder={String(chama.amount)}
                      />
                    </div>
                    <Button
                      className="w-full"
                      onClick={handleContribute}
                      disabled={contribute.isPending}
                    >
                      {contribute.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                      Pay Now
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            ) : (
              <>
                <Button
                  size="lg"
                  className="w-full bg-white text-primary hover:bg-white/90 shadow-lg font-bold text-lg h-14"
                  onClick={handleJoin}
                  disabled={joinChama.isPending || chama.members.length >= chama.maxMembers}
                >
                  {joinChama.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Join Chama"}
                </Button>
                <InviteMemberDialog chamaId={chama.id} chamaName={chama.name} />
              </>
            )}
            <Button variant="ghost" className="w-full text-white hover:bg-white/10">
              <Share2 className="mr-2 h-4 w-4" /> Copy Link
            </Button>
          </div>
        </div>
      </div>

      {/* Chama Controls - Admin & Owner */}
      {(isOwner || user?.role === 'admin') && (
        <ChamaControls
          chamaId={chama.id}
          chamaName={chama.name}
          currentStatus={chama.status}
          isAdmin={user?.role === 'admin'}
          userId={user?.id || ''}
        />
      )}

      <Tabs defaultValue="members" className="w-full">
        <TabsList className="w-full justify-start h-12 bg-transparent border-b rounded-none px-0 gap-8">
          <TabsTrigger
            value="members"
            className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 pb-3 text-base"
          >
            Members ({chama.members.length})
          </TabsTrigger>
          <TabsTrigger
            value="payouts"
            className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 pb-3 text-base"
          >
            Payout Schedule
          </TabsTrigger>
          <TabsTrigger
            value="activity"
            className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 pb-3 text-base"
          >
            Activity Log
          </TabsTrigger>
          {isChairperson && (
            <TabsTrigger
              value="manage"
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 pb-3 text-base"
            >
              Manage
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="members" className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {chama.members.map((member) => (
              <Card key={member.id} className="border-l-4 border-l-primary/20 hover:border-l-primary transition-colors">
                <CardContent className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-4">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={member.user.profileImageUrl} />
                      <AvatarFallback className="bg-primary/10 text-primary font-bold">
                        {member.user.firstName?.[0]}{member.user.lastName?.[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold text-foreground">
                        {member.user.firstName} {member.user.lastName}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>Joined {format(new Date(member.joinDate!), 'MMM d, yyyy')}</span>
                        {member.user.id === chama.ownerId && (
                          <Badge variant="outline" className="text-[10px] h-4 px-1 py-0">Owner</Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge variant={member.status === 'active' ? 'default' : 'secondary'} className="capitalize">
                      {member.status}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="payouts" className="pt-6">
          <RotationBoard
            members={chama.members as any}
            currentCycle={1}
            rotationMethod={chama.payoutMethod}
          />
        </TabsContent>

        <TabsContent value="activity" className="pt-6">
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-muted-foreground">
                <ShieldCheck className="h-12 w-12 mx-auto mb-4 opacity-20" />
                <p>No transactions yet. Be the first to contribute!</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Management Tab - Chairperson Only */}
        {isChairperson && (
          <TabsContent value="manage" className="pt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <MemberRoleManager
                chamaId={chama.id}
                members={chama.members as any}
                currentUserId={user?.id || ''}
                isChairperson={isChairperson}
                onRoleUpdated={() => window.location.reload()}
              />
              <InviteLinkGenerator
                chamaId={chama.id}
                chamaName={chama.name}
                currentMemberCount={chama.members.length}
                maxMembers={chama.maxMembers}
                isChairperson={isChairperson}
                isPublic={false}
                onSettingsUpdated={() => window.location.reload()}
              />
            </div>
          </TabsContent>
        )}
      </Tabs>

      {/* Contribution Receipt Dialog */}
      {lastContribution && (
        <ContributionReceiptDialog
          open={isReceiptDialogOpen}
          onOpenChange={setIsReceiptDialogOpen}
          contribution={lastContribution}
        />
      )}
    </div>
  );
}
