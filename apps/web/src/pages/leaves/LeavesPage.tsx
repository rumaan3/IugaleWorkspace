import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus } from "lucide-react";
import { RequestLeaveSheet } from "./RequestLeaveSheet";
import { EmptyState } from "@/components/common/EmptyState";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface LeaveRecord {
    id: string;
    type: string;
    fromDate: string;
    toDate: string;
    daysCount?: number;
    status: string;
}

function formatLeaveType(value: string): string {
    return value.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatLeaveStatus(value: string): "Approved" | "Pending" | "Rejected" {
    const upper = value.toUpperCase();
    if (upper === "APPROVED") return "Approved";
    if (upper === "REJECTED" || upper === "CANCELLED") return "Rejected";
    return "Pending";
}

export default function LeavesPage() {
    const [isRequestOpen, setIsRequestOpen] = useState(false);
    const [isApprovalOpen, setIsApprovalOpen] = useState(false);
    const [isImpactOpen, setIsImpactOpen] = useState(false);

    const { data: leaves = [], isLoading } = useQuery<LeaveRecord[]>({
        queryKey: ["leaves"],
        queryFn: async () => {
            const res = await api.get("/leaves");
            return Array.isArray(res.data) ? (res.data as LeaveRecord[]) : [];
        },
    });

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Leave Management</h1>
                    <p className="text-muted-foreground">Request and track your time off.</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button onClick={() => setIsRequestOpen(true)}>
                        <Plus className="mr-2 h-4 w-4" /> Request Leave
                    </Button>
                    <Button variant="outline" onClick={() => setIsApprovalOpen(true)}>
                        Approval Queue
                    </Button>
                    <Button variant="outline" onClick={() => setIsImpactOpen(true)}>
                        Team Impact
                    </Button>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm font-medium">Annual Leave Balance</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">12 Days</div>
                        <p className="text-xs text-muted-foreground">Used: 8 days</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm font-medium">Sick Leave Balance</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">5 Days</div>
                        <p className="text-xs text-muted-foreground">Used: 2 days</p>
                    </CardContent>
                </Card>
            </div>

            {isLoading ? (
                <div className="p-8 text-center text-muted-foreground">Loading leaves...</div>
            ) : leaves.length === 0 ? (
                <EmptyState
                    title="No leave requests"
                    description="You haven't submitted any leave requests yet."
                    actionLabel="Request Leave"
                    onAction={() => setIsRequestOpen(true)}
                />
            ) : (
                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Type</TableHead>
                                <TableHead>Date(s)</TableHead>
                                <TableHead>Duration</TableHead>
                                <TableHead className="text-right">Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {leaves.map((leave) => {
                                const status = formatLeaveStatus(leave.status);
                                const days = leave.daysCount || 1;
                                return (
                                    <TableRow key={leave.id}>
                                        <TableCell>{formatLeaveType(leave.type)}</TableCell>
                                        <TableCell>
                                            {new Date(leave.fromDate).toLocaleDateString()} - {new Date(leave.toDate).toLocaleDateString()}
                                        </TableCell>
                                        <TableCell>{days} Day{days > 1 ? "s" : ""}</TableCell>
                                        <TableCell className="text-right">
                                            <Badge variant={status === "Approved" ? "default" : status === "Pending" ? "outline" : "destructive"}>
                                                {status}
                                            </Badge>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </div>
            )}

            <RequestLeaveSheet isOpen={isRequestOpen} onClose={() => setIsRequestOpen(false)} />

            <Sheet open={isApprovalOpen} onOpenChange={(open) => !open && setIsApprovalOpen(false)}>
                <SheetContent className="w-[400px] sm:w-[560px] overflow-y-auto">
                    <SheetHeader className="mb-6">
                        <SheetTitle>Leave Approval Queue</SheetTitle>
                        <SheetDescription>Manager-side non-functional approval drawer from PRD 4.10.</SheetDescription>
                    </SheetHeader>
                    <div className="space-y-3">
                        <div className="rounded-md border p-3">
                            <p className="text-sm font-medium">Ava Johnson • Casual Leave • Mar 01 - Mar 03</p>
                            <p className="text-xs text-muted-foreground mt-1">Coverage conflict: 2 active tasks due during leave.</p>
                        </div>
                        <div className="rounded-md border p-3">
                            <p className="text-sm font-medium">Rahul Singh • Earned Leave • Mar 10 - Mar 12</p>
                            <p className="text-xs text-muted-foreground mt-1">No schedule conflict detected.</p>
                        </div>
                        <div className="space-y-2">
                            <Label>Decision Note</Label>
                            <Textarea placeholder="Reason for approve/reject/modification request..." />
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            <Button variant="outline">Request Change</Button>
                            <Button variant="destructive">Reject</Button>
                            <Button>Approve</Button>
                        </div>
                    </div>
                </SheetContent>
            </Sheet>

            <Sheet open={isImpactOpen} onOpenChange={(open) => !open && setIsImpactOpen(false)}>
                <SheetContent>
                    <SheetHeader className="mb-6">
                        <SheetTitle>Leave Impact Analysis</SheetTitle>
                        <SheetDescription>Task/calendar collision preview before final approval.</SheetDescription>
                    </SheetHeader>
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label>Employee</Label>
                            <Input defaultValue="Ava Johnson" />
                        </div>
                        <div className="space-y-2">
                            <Label>Period</Label>
                            <Input defaultValue="Mar 01, 2026 - Mar 03, 2026" />
                        </div>
                        <div className="rounded-md border p-3 text-sm">
                            3 tasks and 2 calendar slots overlap this leave window. Reassignment recommended.
                        </div>
                        <Button className="w-full">Open Reassignment Planner</Button>
                    </div>
                </SheetContent>
            </Sheet>
        </div>
    );
}
