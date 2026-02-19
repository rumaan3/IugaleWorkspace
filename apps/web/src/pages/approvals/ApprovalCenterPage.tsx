import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle2, Clock3, MessageSquareWarning } from "lucide-react";

type ApprovalType = "SMM Post" | "SEO Blog" | "Calendar Snapshot" | "Estimate" | "Invoice";

interface ApprovalItem {
  id: string;
  title: string;
  type: ApprovalType;
  client: string;
  owner: string;
  status: "For Review" | "Pending Approval" | "Changes Requested";
  due: string;
}

const approvalQueue: ApprovalItem[] = [
  {
    id: "APR-241",
    title: "Instagram Reel - Winter Collection",
    type: "SMM Post",
    client: "Acme Corp",
    owner: "Riya",
    status: "For Review",
    due: "Today 6:00 PM",
  },
  {
    id: "APR-242",
    title: "SEO Blog - B2B Lead Generation Guide",
    type: "SEO Blog",
    client: "Globex",
    owner: "Arun",
    status: "Changes Requested",
    due: "Tomorrow 2:00 PM",
  },
  {
    id: "APR-243",
    title: "March Week 4 Calendar",
    type: "Calendar Snapshot",
    client: "Stark Industries",
    owner: "Nina",
    status: "Pending Approval",
    due: "Feb 28, 2026",
  },
  {
    id: "APR-244",
    title: "Estimate EST-102 Revision",
    type: "Estimate",
    client: "Wayne Labs",
    owner: "Finance Team",
    status: "For Review",
    due: "Feb 27, 2026",
  },
];

export default function ApprovalCenterPage() {
  const [selectedItem, setSelectedItem] = useState<ApprovalItem | null>(null);
  const [isDecisionOpen, setIsDecisionOpen] = useState(false);

  const pending = approvalQueue.filter((item) => item.status === "Pending Approval").length;
  const review = approvalQueue.filter((item) => item.status === "For Review").length;
  const changes = approvalQueue.filter((item) => item.status === "Changes Requested").length;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Approval Center</h1>
          <p className="text-muted-foreground mt-1">
            Non-functional PRD UI for content, calendar, and finance approval flows.
          </p>
        </div>
        <Button variant="outline">Approval SLA Rules</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Pending Approval</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-2xl font-semibold">
              <Clock3 className="h-5 w-5 text-amber-600" />
              {pending}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">For Review</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-2xl font-semibold">
              <MessageSquareWarning className="h-5 w-5 text-blue-600" />
              {review}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Changes Requested</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-2xl font-semibold">
              <CheckCircle2 className="h-5 w-5 text-rose-600" />
              {changes}
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="queue" className="space-y-4">
        <TabsList>
          <TabsTrigger value="queue">Approval Queue</TabsTrigger>
          <TabsTrigger value="calendar">Calendar Sign-off</TabsTrigger>
          <TabsTrigger value="financial">Estimate / Invoice</TabsTrigger>
        </TabsList>

        <TabsContent value="queue" className="space-y-3">
          {approvalQueue.map((item) => (
            <div key={item.id} className="rounded-md border p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">{item.title}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {item.client} • {item.type} • Owner: {item.owner}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline">{item.status}</Badge>
                <Badge variant="secondary">Due: {item.due}</Badge>
                <Button size="sm" onClick={() => setSelectedItem(item)}>Review</Button>
              </div>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="calendar">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Calendar Approval Window</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="rounded-md border p-3">Weekly Approval Send Day: Friday 5:00 PM</div>
              <div className="rounded-md border p-3">Monthly Approval Send Day: 25th of each month</div>
              <div className="rounded-md border p-3">Auto Reminder if no response in 48 hours</div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="financial">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Client Finance Approvals</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="rounded-md border p-3">Estimate approvals gate invoice creation.</div>
              <div className="rounded-md border p-3">Invoices support reminder cadence and payment status workflow.</div>
              <div className="rounded-md border p-3">Audit history retained for every decision event.</div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Sheet open={!!selectedItem} onOpenChange={(open) => !open && setSelectedItem(null)}>
        <SheetContent className="w-[420px] sm:w-[620px] overflow-y-auto">
          <SheetHeader className="mb-6">
            <SheetTitle>{selectedItem?.title || "Approval Review"}</SheetTitle>
            <SheetDescription>Side drawer preview for review decisions and comments.</SheetDescription>
          </SheetHeader>

          {selectedItem && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="rounded-md border p-3">
                  <p className="text-muted-foreground">Type</p>
                  <p className="font-medium">{selectedItem.type}</p>
                </div>
                <div className="rounded-md border p-3">
                  <p className="text-muted-foreground">Status</p>
                  <p className="font-medium">{selectedItem.status}</p>
                </div>
                <div className="rounded-md border p-3">
                  <p className="text-muted-foreground">Client</p>
                  <p className="font-medium">{selectedItem.client}</p>
                </div>
                <div className="rounded-md border p-3">
                  <p className="text-muted-foreground">Owner</p>
                  <p className="font-medium">{selectedItem.owner}</p>
                </div>
              </div>

              <div className="rounded-md border p-4 text-sm text-muted-foreground">
                Preview area (non-functional): content render / calendar snapshot / estimate PDF / invoice preview.
              </div>

              <div className="flex items-center gap-2">
                <Button onClick={() => setIsDecisionOpen(true)}>Open Decision Popup</Button>
                <Button variant="outline">View Full Audit Trail</Button>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      <Sheet open={isDecisionOpen} onOpenChange={(open) => !open && setIsDecisionOpen(false)}>
        <SheetContent>
          <SheetHeader className="mb-6">
            <SheetTitle>Approval Decision</SheetTitle>
            <SheetDescription>Popup UI for approve / request changes / reject actions.</SheetDescription>
          </SheetHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Decision</Label>
              <Input defaultValue="Approve" />
            </div>
            <div className="space-y-2">
              <Label>Comment to Team / Client</Label>
              <Textarea placeholder="Add context for this decision..." />
            </div>
            <Button className="w-full">Save Decision (UI Only)</Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
