import { useAuth } from "@/hooks/use-auth";
import { useChamas } from "@/hooks/use-chamas";
import { CreateChamaDialog } from "@/components/CreateChamaDialog";
import { ChamaCard } from "@/components/ChamaCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Wallet, TrendingUp, AlertCircle } from "lucide-react";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: chamas, isLoading, error } = useChamas();

  if (isLoading) {
    return (
      <div className="container max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
        <div className="flex flex-col sm:flex-row justify-between gap-4">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container max-w-7xl mx-auto p-8 text-center text-destructive">
        <AlertCircle className="h-12 w-12 mx-auto mb-4" />
        <h2 className="text-xl font-bold">Failed to load dashboard</h2>
        <p>Please try refreshing the page.</p>
      </div>
    );
  }

  const activeChamas = chamas?.filter(c => c.status === 'active') || [];
  const pendingChamas = chamas?.filter(c => c.status === 'draft') || [];
  const totalValue = activeChamas.reduce((acc, c) => acc + (c.amount * c.maxMembers), 0);

  return (
    <div className="container max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-6">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">
            Welcome back, {user?.firstName}
          </h1>
          <p className="text-muted-foreground mt-1">
            Track your savings and upcoming payouts.
          </p>
        </div>
        <CreateChamaDialog />
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="card-gradient border-none shadow-md">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Active Value
            </CardTitle>
            <Wallet className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">KES {totalValue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">
              In {activeChamas.length} active circles
            </p>
          </CardContent>
        </Card>

        <Card className="card-gradient border-none shadow-md">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Next Contribution
            </CardTitle>
            <AlertCircle className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">KES 0</div>
            <p className="text-xs text-muted-foreground mt-1">
              No payments due this week
            </p>
          </CardContent>
        </Card>

        <Card className="card-gradient border-none shadow-md">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Expected Payouts
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">KES 0</div>
            <p className="text-xs text-muted-foreground mt-1">
              Next payout details pending
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Active Chamas */}
      <section className="space-y-4">
        <h2 className="text-xl font-display font-semibold flex items-center gap-2">
          Your Chamas
        </h2>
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {chamas?.map((chama) => (
              <ChamaCard key={chama.id} chama={chama} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function PlusCircle({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="10"/>
      <path d="M8 12h8"/>
      <path d="M12 8v8"/>
    </svg>
  );
}
