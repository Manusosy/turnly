import { useAuth } from "@/hooks/use-auth";
import { useChamas } from "@/hooks/use-chamas";
import { CreateChamaDialog } from "@/components/CreateChamaDialog";
import { ChamaCard } from "@/components/ChamaCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Wallet, TrendingUp, AlertCircle, ShieldCheck } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: chamas, isLoading, error } = useChamas();

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row justify-between gap-4">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center text-destructive">
        <AlertCircle className="h-12 w-12 mx-auto mb-4" />
        <h2 className="text-xl font-bold">Failed to load dashboard</h2>
        <p>Please try refreshing the page.</p>
      </div>
    );
  }

  const activeChamas = chamas?.filter(c => c.status === 'active') || [];
  const totalValue = activeChamas.reduce((acc, c) => acc + (c.amount * c.maxMembers), 0);
  const nextContribution = 0; // Placeholder

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* KYC Alert */}
      {user && !user.isKycVerified && (
        <Alert className="bg-amber-50 border-amber-200">
          <ShieldCheck className="h-5 w-5 text-amber-600" />
          <AlertTitle className="text-amber-800 font-bold">Verification Required</AlertTitle>
          <AlertDescription className="text-amber-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <span>To ensure community trust, Chairpersons and Treasurers must complete KYC verification.</span>
            <Link href="/kyc">
              <Button size="sm" className="bg-amber-600 hover:bg-amber-700">Complete KYC</Button>
            </Link>
          </AlertDescription>
        </Alert>
      )}

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-slate-900 to-slate-800 text-white border-none shadow-xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-300">Total Savings</CardTitle>
            <Wallet className="h-4 w-4 text-emerald-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">KES {totalValue.toLocaleString()}</div>
            <p className="text-xs text-slate-400 mt-1">Across {activeChamas.length} chamas</p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm bg-white">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Next Contribution</CardTitle>
            <AlertCircle className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">KES {nextContribution.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">Due in 5 days</p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm bg-white">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">My Payouts</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">KES 0</div>
            <p className="text-xs text-muted-foreground mt-1">Next payout pending</p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm bg-white flex flex-col justify-center items-center text-center p-6 cursor-pointer hover:bg-slate-50 transition-colors group">
          <div className="h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
            <PlusCircle className="h-5 w-5 text-emerald-600" />
          </div>
          <CreateChamaDialog trigger={<span className="text-sm font-semibold text-emerald-700">Create New Chama</span>} />
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Column: Active Chamas */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-display font-semibold text-slate-900">Your Chamas</h2>
            <Link href="/chamas">
              <Button variant="link" className="text-emerald-600">View All</Button>
            </Link>
          </div>

          {chamas?.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed rounded-xl bg-muted/30">
              <div className="mx-auto h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <PlusCircle className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold">No Chamas yet</h3>
              <p className="text-muted-foreground max-w-sm mx-auto mt-2 mb-6">
                Create your first savings circle to start saving with friends.
              </p>
              <CreateChamaDialog />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {activeChamas.map((chama) => (
                <ChamaCard key={chama.id} chama={chama} />
              ))}
              {/* Show pending if no active */}
              {activeChamas.length === 0 && chamas?.map((chama) => (
                <ChamaCard key={chama.id} chama={chama} />
              ))}
            </div>
          )}
        </div>

        {/* Side Column: Recent Activity */}
        <div className="space-y-6">
          <h2 className="text-xl font-display font-semibold text-slate-900">Recent Activity</h2>
          <Card className="border-none shadow-sm bg-white">
            <CardContent className="p-0">
              <div className="divide-y divide-slate-100">
                <div className="p-4 flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                    <Wallet className="h-4 w-4 text-emerald-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">Deposit Confirmed</p>
                    <p className="text-xs text-slate-500">Today, 10:23 AM</p>
                  </div>
                  <span className="text-sm font-bold text-emerald-600">+500</span>
                </div>
                <div className="p-4 flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <TrendingUp className="h-4 w-4 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">Payout Assigned</p>
                    <p className="text-xs text-slate-500">Yesterday</p>
                  </div>
                  <span className="text-sm font-bold text-slate-900">Cycle 1</span>
                </div>
                <div className="p-4 text-center">
                  <Button variant="ghost" size="sm" className="text-xs text-muted-foreground">View All Activity</Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-900 text-white border-none shadow-lg p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <ShieldCheck size={100} />
            </div>
            <div className="relative z-10 space-y-4">
              <h3 className="font-bold text-lg">Detailed Reports</h3>
              <p className="text-sm text-slate-300">Download your monthly contribution and payout statements.</p>
              <Link href="/reports">
                <Button size="sm" variant="secondary" className="w-full bg-white text-slate-900 hover:bg-slate-100">Go to Reports</Button>
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function PlusCircle({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="10" />
      <path d="M8 12h8" />
      <path d="M12 8v8" />
    </svg>
  );
}
