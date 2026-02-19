import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, TrendingUp, CircleCheckBig, AlertTriangle } from "lucide-react";

interface TaskAnalyticsSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

const lifecycle = [
  { stage: "To Do", avg: "1.9 days", pct: 32, color: "bg-slate-500" },
  { stage: "In Progress", avg: "2.7 days", pct: 44, color: "bg-blue-500" },
  { stage: "Review", avg: "1.2 days", pct: 18, color: "bg-amber-500" },
  { stage: "Done", avg: "0.4 days", pct: 6, color: "bg-green-500" },
];

export function TaskAnalyticsSheet({ isOpen, onClose }: TaskAnalyticsSheetProps) {
  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-[420px] sm:w-[560px] overflow-y-auto">
        <SheetHeader className="mb-6">
          <SheetTitle>Task Analytics</SheetTitle>
          <SheetDescription>
            Non-functional PRD preview for lifecycle and delivery performance.
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Cycle Time</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 text-2xl font-bold">
                  <Clock className="h-5 w-5 text-muted-foreground" />
                  5.8d
                </div>
                <p className="text-xs text-muted-foreground">Median across closed tasks</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">On-time Delivery</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 text-2xl font-bold">
                  <CircleCheckBig className="h-5 w-5 text-green-600" />
                  81%
                </div>
                <p className="text-xs text-muted-foreground">Trailing 30 days</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Blocked Tasks</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 text-2xl font-bold">
                  <AlertTriangle className="h-5 w-5 text-amber-600" />
                  12
                </div>
                <p className="text-xs text-muted-foreground">Awaiting dependency/input</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Velocity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 text-2xl font-bold">
                  <TrendingUp className="h-5 w-5 text-blue-600" />
                  +14%
                </div>
                <p className="text-xs text-muted-foreground">vs previous sprint</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Lifecycle Stage Distribution</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {lifecycle.map((item) => (
                <div key={item.stage} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium">{item.stage}</span>
                    <span className="text-muted-foreground">{item.avg}</span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div className={`h-full ${item.color}`} style={{ width: `${item.pct}%` }} />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">PRD Lifecycle Flags</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              <Badge variant="secondary">Unassigned Queue</Badge>
              <Badge variant="secondary">Aging Tasks</Badge>
              <Badge variant="secondary">Task to Timesheet Sync</Badge>
              <Badge variant="secondary">Priority SLA</Badge>
              <Badge variant="secondary">Reopen Rate</Badge>
            </CardContent>
          </Card>
        </div>
      </SheetContent>
    </Sheet>
  );
}

