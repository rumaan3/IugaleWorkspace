import { useState } from "react";
import { Activity, BellRing, CalendarDays, CheckCircle, ClipboardList, Plus, TrendingUp, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { AddWidgetSheet } from "./AddWidgetSheet";
import { formatCurrency, usePreferredCurrency } from "@/lib/currency";

export default function DashboardPage() {
    const [isAddWidgetOpen, setIsAddWidgetOpen] = useState(false);
    const [isLeaveRequestOpen, setIsLeaveRequestOpen] = useState(false);
    const [isStatsPromptOpen, setIsStatsPromptOpen] = useState(false);
    const { currency } = usePreferredCurrency();

    const stats = [
        { title: "Total Revenue", value: formatCurrency(45231.89, currency), change: "+20.1% from last month", icon: TrendingUp },
        { title: "Active Projects", value: "12", change: "+2 new this week", icon: Activity },
        { title: "My Tasks", value: "24", change: "4 overdue", icon: CheckCircle },
        { title: "Team Availability", value: "85%", change: "3 on leave", icon: Users },
    ];

    const notifications = [
        { title: "Task assigned", detail: "You were assigned: SEO homepage audit", time: "5m ago" },
        { title: "Calendar approval", detail: "March week 1 pending client sign-off", time: "18m ago" },
        { title: "Leave update", detail: "Ava leave request approved", time: "1h ago" },
    ];

    const contentPipeline = [
        { stage: "Draft", count: 11, color: "bg-slate-500" },
        { stage: "For Review", count: 6, color: "bg-blue-500" },
        { stage: "Approved", count: 4, color: "bg-emerald-500" },
        { stage: "Scheduled", count: 9, color: "bg-violet-500" },
    ];

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
                    <p className="text-muted-foreground mt-1">Role-based overview with quick workflow actions.</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" onClick={() => setIsStatsPromptOpen(true)}>
                        Submit Monthly Stats
                    </Button>
                    <Button onClick={() => setIsAddWidgetOpen(true)}>
                        <Plus className="mr-2 h-4 w-4" /> Add Widget
                    </Button>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {stats.map((stat) => (
                    <Card key={stat.title}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                            <stat.icon className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stat.value}</div>
                            <p className="text-xs text-muted-foreground">{stat.change}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <Card className="col-span-4">
                    <CardHeader>
                        <CardTitle>Project Overview</CardTitle>
                    </CardHeader>
                    <CardContent className="pl-2">
                        <div className="h-[200px] flex items-center justify-center text-muted-foreground border-2 border-dashed rounded-md">
                            Agency KPI Chart Placeholder
                        </div>
                    </CardContent>
                </Card>

                <Card className="col-span-3">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>Leave Balance</CardTitle>
                        <Button size="sm" onClick={() => setIsLeaveRequestOpen(true)}>+ Request Leave</Button>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <div className="rounded-md border p-3 flex items-center justify-between">
                            <span className="text-sm">Casual Leave (CL)</span>
                            <Badge variant="secondary">7 days</Badge>
                        </div>
                        <div className="rounded-md border p-3 flex items-center justify-between">
                            <span className="text-sm">Earned Leave (EL)</span>
                            <Badge variant="secondary">13 days</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Recent: Feb 10-11 Sick Leave (Approved)
                        </p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-base">Notifications Center</CardTitle>
                        <BellRing className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {notifications.map((item) => (
                            <div key={item.title} className="rounded-md border p-3">
                                <p className="text-sm font-medium">{item.title}</p>
                                <p className="text-xs text-muted-foreground">{item.detail}</p>
                                <p className="text-xs text-muted-foreground mt-1">{item.time}</p>
                            </div>
                        ))}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-base">Content Pipeline</CardTitle>
                        <ClipboardList className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {contentPipeline.map((row) => (
                            <div key={row.stage} className="space-y-1">
                                <div className="flex items-center justify-between text-sm">
                                    <span>{row.stage}</span>
                                    <span className="font-medium">{row.count}</span>
                                </div>
                                <div className="h-2 bg-muted rounded-full overflow-hidden">
                                    <div className={`h-full ${row.color}`} style={{ width: `${Math.min(row.count * 9, 100)}%` }} />
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-base">Upcoming Schedule</CardTitle>
                        <CalendarDays className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent className="space-y-3 text-sm">
                        <div className="rounded-md border p-3">10:30 AM - Client call (Acme)</div>
                        <div className="rounded-md border p-3">1:00 PM - SEO draft review</div>
                        <div className="rounded-md border p-3">4:00 PM - Calendar approval checkpoint</div>
                    </CardContent>
                </Card>
            </div>

            <AddWidgetSheet isOpen={isAddWidgetOpen} onClose={() => setIsAddWidgetOpen(false)} />

            <Sheet open={isLeaveRequestOpen} onOpenChange={(open) => !open && setIsLeaveRequestOpen(false)}>
                <SheetContent>
                    <SheetHeader className="mb-6">
                        <SheetTitle>Quick Leave Request</SheetTitle>
                        <SheetDescription>Compact dashboard form from PRD leave widget flow.</SheetDescription>
                    </SheetHeader>
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label>Leave Type</Label>
                            <Input defaultValue="Casual Leave" />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-2">
                                <Label>Start Date</Label>
                                <Input type="date" />
                            </div>
                            <div className="space-y-2">
                                <Label>End Date</Label>
                                <Input type="date" />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>Reason</Label>
                            <Textarea placeholder="Add leave reason..." />
                        </div>
                        <Button className="w-full">Submit Leave Request</Button>
                    </div>
                </SheetContent>
            </Sheet>

            <Sheet open={isStatsPromptOpen} onOpenChange={(open) => !open && setIsStatsPromptOpen(false)}>
                <SheetContent>
                    <SheetHeader className="mb-6">
                        <SheetTitle>Monthly Client Stats Prompt</SheetTitle>
                        <SheetDescription>UI-only reminder flow for PRD section 4.18.</SheetDescription>
                    </SheetHeader>
                    <div className="space-y-4">
                        <div className="rounded-md border p-3 text-sm">
                            Deadline: 2 days before month end. Missing submission notifies reporting manager.
                        </div>
                        <div className="space-y-2">
                            <Label>Assigned Client</Label>
                            <Input defaultValue="Acme Corp" />
                        </div>
                        <div className="space-y-2">
                            <Label>Month</Label>
                            <Input type="month" />
                        </div>
                        <Button className="w-full">Open Stats Entry Form</Button>
                    </div>
                </SheetContent>
            </Sheet>
        </div>
    );
}
