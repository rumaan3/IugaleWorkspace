import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { Activity, BarChart, DollarSign, FileText, Plus, Search, Users } from "lucide-react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type ReportType =
  | "SEO"
  | "SMM"
  | "SOCIAL_MEDIA_REPORT"
  | "SOCIAL_MEDIA_MANAGEMENT"
  | "WORDPRESS"
  | "SOFTWARE_DEVELOPMENT"
  | "GRAPHIC_DESIGN"
  | "UI_UX_DESIGN"
  | "OTHER";

interface ApiClient {
  id: string;
  companyName: string;
}

interface ReportListRow {
  id: string;
  clientId: string;
  clientName: string;
  reportName: string;
  type: ReportType;
  period: string;
  updatedAt: string;
}

const REPORT_TYPE_LABELS: Record<ReportType, string> = {
  SEO: "SEO",
  SMM: "SMM",
  SOCIAL_MEDIA_REPORT: "Social Media",
  SOCIAL_MEDIA_MANAGEMENT: "Social Media Mgmt",
  WORDPRESS: "WordPress",
  SOFTWARE_DEVELOPMENT: "Software Dev",
  GRAPHIC_DESIGN: "Graphic Design",
  UI_UX_DESIGN: "UI/UX Design",
  OTHER: "Other",
};

export default function ReportsPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  const { data: clients = [] } = useQuery<ApiClient[]>({
    queryKey: ["clients", "report-list"],
    queryFn: async () => {
      const res = await api.get("/clients");
      const payload = res.data as ApiClient[] | { data?: ApiClient[] };
      if (Array.isArray(payload)) return payload;
      return payload.data || [];
    },
  });

  const reportRows = useMemo<ReportListRow[]>(() => {
    const source = clients.length > 0 ? clients : [{ id: "fallback-client", companyName: "Default Client" }];
    const reportTypes: ReportType[] = ["SEO", "SMM", "SOCIAL_MEDIA_REPORT", "WORDPRESS", "SOFTWARE_DEVELOPMENT"];
    return source.flatMap((client, index) => {
      const base = reportTypes[index % reportTypes.length];
      return [
        {
          id: `${client.id}-monthly`,
          clientId: client.id,
          clientName: client.companyName,
          reportName: `${REPORT_TYPE_LABELS[base]} Monthly Report`,
          type: base,
          period: "2026-02",
          updatedAt: "Today, 11:20 AM",
        },
        {
          id: `${client.id}-weekly`,
          clientId: client.id,
          clientName: client.companyName,
          reportName: `${REPORT_TYPE_LABELS[base]} Weekly Snapshot`,
          type: base,
          period: "2026-W07",
          updatedAt: "Yesterday, 06:45 PM",
        },
      ];
    });
  }, [clients]);

  const filteredRows = useMemo(() => {
    const query = search.toLowerCase();
    return reportRows.filter((row) => {
      return (
        row.clientName.toLowerCase().includes(query) ||
        row.reportName.toLowerCase().includes(query) ||
        REPORT_TYPE_LABELS[row.type].toLowerCase().includes(query)
      );
    });
  }, [reportRows, search]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Reports & Analytics</h1>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline">
            <Link to="/reports/client-performance">Client Performance Entry</Link>
          </Button>
          <Button onClick={() => navigate("/reports/builder/new")} className="gap-2">
            <Plus className="h-4 w-4" />
            New Report
          </Button>
        </div>
      </div>

      <Tabs defaultValue="performance" className="space-y-4">
        <TabsList>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="financial">Financial</TabsTrigger>
          <TabsTrigger value="projects">Projects</TabsTrigger>
          <TabsTrigger value="report-builder">Report Builder</TabsTrigger>
        </TabsList>

        <TabsContent value="performance" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Task Completion Rate</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">87%</div>
                <p className="text-xs text-muted-foreground">+2.5% from last month</p>
              </CardContent>
            </Card>
          </div>
          <Card className="col-span-4">
            <CardHeader>
              <CardTitle>Employee Efficiency</CardTitle>
            </CardHeader>
            <CardContent className="pl-2">
              <div className="h-[300px] flex items-center justify-center border-2 border-dashed rounded-md text-muted-foreground">
                <BarChart className="mr-2 h-4 w-4" /> Chart Placeholder
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="financial" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Revenue vs Expenses</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] flex items-center justify-center border-2 border-dashed rounded-md text-muted-foreground">
                <DollarSign className="mr-2 h-4 w-4" /> Financial Chart Placeholder
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="projects" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Project Health Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] flex items-center justify-center border-2 border-dashed rounded-md text-muted-foreground">
                <Users className="mr-2 h-4 w-4" /> Project Status Chart Placeholder
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="report-builder" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <FileText className="h-4 w-4" />
                Report Builder
              </CardTitle>
              <CardDescription>
                Client-wise reports list. Tap any report to open detailed report builder page.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative max-w-md">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  className="pl-9"
                  placeholder="Search by client, report name, or type..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>

              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Client</TableHead>
                      <TableHead>Report</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Period</TableHead>
                      <TableHead>Updated</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredRows.map((row) => (
                      <TableRow key={row.id}>
                        <TableCell>{row.clientName}</TableCell>
                        <TableCell>{row.reportName}</TableCell>
                        <TableCell>{REPORT_TYPE_LABELS[row.type]}</TableCell>
                        <TableCell>{row.period}</TableCell>
                        <TableCell>{row.updatedAt}</TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => navigate(`/reports/builder/${row.id}`)}
                          >
                            Open
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                    {filteredRows.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center text-muted-foreground">
                          No reports found.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
