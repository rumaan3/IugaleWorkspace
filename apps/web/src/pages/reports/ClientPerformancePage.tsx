import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, usePreferredCurrency } from "@/lib/currency";

export default function ClientPerformancePage() {
  const { currency, symbol } = usePreferredCurrency();
  const [rows, setRows] = useState([
    { client: "Acme Corp", month: "2026-02", leads: 184, revenue: 24400, roas: "3.8x" },
    { client: "Stark Industries", month: "2026-02", leads: 96, revenue: 18200, roas: "2.9x" },
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Client Performance Stats</h1>
        <p className="text-muted-foreground mt-1">
          PRD section 4.18 UI for entering and reviewing campaign performance metrics.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add Performance Snapshot</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Client</Label>
              <Input placeholder="Select client" />
            </div>
            <div className="space-y-2">
              <Label>Month</Label>
              <Input type="month" />
            </div>
            <div className="space-y-2">
              <Label>Leads</Label>
              <Input placeholder="0" />
            </div>
            <div className="space-y-2">
              <Label>Revenue</Label>
              <Input placeholder={`${symbol}0.00`} />
            </div>
            <div className="space-y-2">
              <Label>ROAS</Label>
              <Input placeholder="e.g. 3.4x" />
            </div>
            <div className="space-y-2">
              <Label>Conversion Rate</Label>
              <Input placeholder="e.g. 4.2%" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Notes</Label>
            <Textarea placeholder="Campaign wins, blockers, recommended next actions..." />
          </div>
          <Button onClick={() => setRows((prev) => [...prev])}>Save Snapshot (UI Only)</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent Entries</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {rows.map((row, index) => (
            <div key={`${row.client}-${index}`} className="rounded-md border p-3 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">{row.client}</p>
                <p className="text-xs text-muted-foreground">{row.month}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary">{row.leads} leads</Badge>
                <Badge variant="secondary">{formatCurrency(row.revenue, currency)}</Badge>
                <Badge>{row.roas}</Badge>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
