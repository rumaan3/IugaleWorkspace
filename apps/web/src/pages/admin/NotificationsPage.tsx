import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Bell } from "lucide-react";
import { SendNotificationSheet } from "./SendNotificationSheet";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function NotificationsPage() {
    const [isSendOpen, setIsSendOpen] = useState(false);
    const [isAutomationOpen, setIsAutomationOpen] = useState(false);

    const history = [
        { id: 1, type: "Alert", title: "System Maintenance", recipients: "All Users", date: "Oct 20, 2023", priority: "High" },
        { id: 2, type: "Info", title: "New Feature Released", recipients: "All Users", date: "Oct 15, 2023", priority: "Normal" },
    ];

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Notifications</h1>
                    <p className="text-muted-foreground">Broadcast messages to your organization.</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button onClick={() => setIsSendOpen(true)}>
                        <Bell className="mr-2 h-4 w-4" /> Send Notification
                    </Button>
                    <Button variant="outline" onClick={() => setIsAutomationOpen(true)}>
                        Automated Reports
                    </Button>
                </div>
            </div>

            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Title</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead>Recipients</TableHead>
                            <TableHead>Date Sent</TableHead>
                            <TableHead className="text-right">Priority</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {history.map((item) => (
                            <TableRow key={item.id}>
                                <TableCell className="font-medium">{item.title}</TableCell>
                                <TableCell>{item.type}</TableCell>
                                <TableCell>{item.recipients}</TableCell>
                                <TableCell>{item.date}</TableCell>
                                <TableCell className="text-right">
                                    <Badge variant={item.priority === "High" ? "destructive" : "secondary"}>{item.priority}</Badge>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            <SendNotificationSheet isOpen={isSendOpen} onClose={() => setIsSendOpen(false)} />

            <Sheet open={isAutomationOpen} onOpenChange={(open) => !open && setIsAutomationOpen(false)}>
                <SheetContent className="w-[400px] sm:w-[560px] overflow-y-auto">
                    <SheetHeader className="mb-6">
                        <SheetTitle>Automated Report Scheduler</SheetTitle>
                        <SheetDescription>UI-only setup for PRD daily/monthly report automation.</SheetDescription>
                    </SheetHeader>
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label>Daily Task Summary Time</Label>
                            <Input defaultValue="18:30" />
                        </div>
                        <div className="space-y-2">
                            <Label>Monthly Performance Dispatch</Label>
                            <Input defaultValue="Last working day • 19:00" />
                        </div>
                        <div className="space-y-2">
                            <Label>Recipients Scope</Label>
                            <Input defaultValue="Reporting Managers + Super Admin + Clients" />
                        </div>
                        <div className="space-y-2">
                            <Label>Reminder Rule</Label>
                            <Textarea defaultValue="Trigger reminder for pending stats 2 days before month end." />
                        </div>
                        <Button className="w-full">Save Automation Rules</Button>
                    </div>
                </SheetContent>
            </Sheet>
        </div>
    );
}
