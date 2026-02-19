import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency, usePreferredCurrency } from "@/lib/currency";

export default function ClientPortalPreviewPage() {
  const { currency } = usePreferredCurrency();
  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Client Portal Preview</h1>
          <p className="text-muted-foreground mt-1">
            UI-only portal view for approvals, invoice visibility, and delivery snapshots.
          </p>
        </div>
        <Badge>Portal Mode</Badge>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Pending Approvals</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">7</div>
            <p className="text-xs text-muted-foreground">Posts + blogs awaiting sign-off</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Open Invoices</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{formatCurrency(4200, currency)}</div>
            <p className="text-xs text-muted-foreground">2 invoices due this week</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Delivery Health</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">On Track</div>
            <p className="text-xs text-muted-foreground">Weekly calendar submitted</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Approval Queue</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <ApprovalRow title="Instagram Reel - Product Launch" type="SMM Post" />
          <ApprovalRow title="SEO Blog - AI Marketing Trends 2026" type="Blog Content" />
          <ApprovalRow title="Monthly Content Calendar (Week 4)" type="Calendar Snapshot" />
        </CardContent>
      </Card>
    </div>
  );
}

function ApprovalRow({ title, type }: { title: string; type: string }) {
  return (
    <div className="rounded-md border p-3 flex items-center justify-between">
      <div>
        <p className="text-sm font-medium">{title}</p>
        <p className="text-xs text-muted-foreground">{type}</p>
      </div>
      <div className="flex items-center gap-2">
        <Button size="sm" variant="outline">Request Changes</Button>
        <Button size="sm">Approve</Button>
      </div>
    </div>
  );
}
