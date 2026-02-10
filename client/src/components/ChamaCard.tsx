import { Link } from "wouter";
import { type Chama } from "@shared/schema";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Calendar, Coins, ArrowRight } from "lucide-react";
import { format } from "date-fns";

export function ChamaCard({ chama }: { chama: Chama }) {
  const statusColors = {
    draft: "bg-gray-100 text-gray-700",
    active: "bg-emerald-100 text-emerald-700",
    paused: "bg-amber-100 text-amber-700",
    frozen: "bg-red-100 text-red-700",
    completed: "bg-blue-100 text-blue-700",
  };

  return (
    <Card className="group hover:shadow-lg transition-all duration-300 border-border/50 bg-card/50 backdrop-blur-sm overflow-hidden flex flex-col h-full">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start gap-4">
          <CardTitle className="text-xl font-bold font-display line-clamp-1 group-hover:text-primary transition-colors">
            {chama.name}
          </CardTitle>
          <Badge variant="secondary" className={`${statusColors[chama.status as keyof typeof statusColors]} capitalize shrink-0`}>
            {chama.status}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground line-clamp-2 min-h-[2.5rem]">
          {chama.description || "No description provided."}
        </p>
      </CardHeader>
      
      <CardContent className="space-y-3 flex-1">
        <div className="flex items-center gap-2 text-sm text-foreground/80">
          <Coins className="h-4 w-4 text-primary" />
          <span className="font-semibold">KES {chama.amount.toLocaleString()}</span>
          <span className="text-muted-foreground">/ {chama.frequency}</span>
        </div>
        
        <div className="flex items-center gap-2 text-sm text-foreground/80">
          <Users className="h-4 w-4 text-primary" />
          <span>Max {chama.maxMembers} members</span>
        </div>

        <div className="flex items-center gap-2 text-sm text-foreground/80">
          <Calendar className="h-4 w-4 text-primary" />
          <span>{chama.durationCycles} cycles total</span>
        </div>
      </CardContent>

      <CardFooter className="pt-3 border-t bg-muted/20">
        <Link href={`/chamas/${chama.id}`} className="w-full">
          <div className="w-full inline-flex items-center justify-center gap-2 text-sm font-semibold text-primary hover:text-primary/80 transition-colors cursor-pointer py-2">
            View Details <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </div>
        </Link>
      </CardFooter>
    </Card>
  );
}
