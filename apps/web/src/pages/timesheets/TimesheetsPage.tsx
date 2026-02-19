import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, Clock, Mail } from "lucide-react";
import { LogTimeSheet } from "./LogTimeSheet";
import { EmptyState } from "@/components/common/EmptyState";
import { api } from "@/lib/api";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

interface TimeEntryRecord {
    id: string;
    startTime: string;
    duration?: number | null;
    isBillable?: boolean;
    description?: string | null;
    task?: {
        title?: string;
        project?: {
            name?: string;
        } | null;
    } | null;
    user: {
        id: string;
        name?: string | null;
        email: string;
    };
}

interface TeamMember {
    id: string;
    role: string;
    user: {
        id: string;
        name: string;
        email: string;
    };
}

interface UsersResponse {
    data: TeamMember[];
}

interface MonthlyUserSummary {
    name: string;
    email: string;
    role: string;
    totalHours: number;
    billableHours: number;
    entries: number;
}

function decodeUserIdFromToken(): string | null {
    const token = localStorage.getItem("token");
    if (!token) return null;
    const parts = token.split(".");
    if (parts.length < 2) return null;
    try {
        const normalized = parts[1].replace(/-/g, "+").replace(/_/g, "/");
        const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
        const payload = JSON.parse(atob(padded)) as { sub?: string };
        return payload.sub || null;
    } catch {
        return null;
    }
}

function toMonthKey(dateValue: string | Date): string {
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) {
        const now = new Date();
        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    }
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function formatHoursFromSeconds(seconds?: number | null): number {
    if (!seconds || Number.isNaN(seconds)) return 0;
    return Number((seconds / 3600).toFixed(2));
}

function formatMonthLabel(monthKey: string): string {
    const [year, month] = monthKey.split("-").map((value) => Number(value));
    if (!year || !month) return monthKey;
    return new Date(year, month - 1, 1).toLocaleString(undefined, {
        month: "long",
        year: "numeric",
    });
}

export default function TimesheetsPage() {
    const { toast } = useToast();
    const [isLogTimeOpen, setIsLogTimeOpen] = useState(false);
    const [selectedMonth, setSelectedMonth] = useState("");
    const currentUserId = decodeUserIdFromToken();

    const { data: entries = [], isLoading: isEntriesLoading } = useQuery<TimeEntryRecord[]>({
        queryKey: ["time-entries"],
        queryFn: async () => {
            const res = await api.get("/time-entries");
            return Array.isArray(res.data) ? (res.data as TimeEntryRecord[]) : [];
        },
    });

    const { data: team = [] } = useQuery<TeamMember[]>({
        queryKey: ["team", "timesheets"],
        queryFn: async () => {
            const res = await api.get("/users");
            const payload = res.data as TeamMember[] | UsersResponse;
            if (Array.isArray(payload)) return payload;
            return payload.data || [];
        },
    });

    const currentUserMember = useMemo(
        () => team.find((member) => member.user.id === currentUserId) || null,
        [team, currentUserId],
    );

    const myEntries = useMemo(
        () => entries.filter((entry) => entry.user.id === currentUserId),
        [entries, currentUserId],
    );

    const latestMonth = useMemo(() => {
        if (myEntries.length === 0) {
            return toMonthKey(new Date());
        }
        const latest = myEntries.reduce((acc, item) => {
            const current = new Date(item.startTime);
            return current > acc ? current : acc;
        }, new Date(myEntries[0].startTime));
        return toMonthKey(latest);
    }, [myEntries]);

    useEffect(() => {
        if (!selectedMonth) {
            setSelectedMonth(latestMonth);
        }
    }, [latestMonth, selectedMonth]);

    const activeMonth = selectedMonth || latestMonth;

    const myMonthlyEntries = useMemo(
        () => myEntries.filter((entry) => toMonthKey(entry.startTime) === activeMonth),
        [myEntries, activeMonth],
    );

    const currentUserSummary = useMemo<MonthlyUserSummary>(() => {
        const name =
            currentUserMember?.user.name ||
            myMonthlyEntries[0]?.user.name ||
            "My Account";
        const email =
            currentUserMember?.user.email ||
            myMonthlyEntries[0]?.user.email ||
            "";
        const role = currentUserMember?.role || "EMPLOYEE";
        const totalHours = myMonthlyEntries.reduce(
            (acc, entry) => acc + formatHoursFromSeconds(entry.duration),
            0,
        );
        const billableHours = myMonthlyEntries.reduce(
            (acc, entry) => acc + (entry.isBillable === false ? 0 : formatHoursFromSeconds(entry.duration)),
            0,
        );
        return {
            name,
            email,
            role,
            totalHours: Number(totalHours.toFixed(2)),
            billableHours: Number(billableHours.toFixed(2)),
            entries: myMonthlyEntries.length,
        };
    }, [myMonthlyEntries, currentUserMember]);

    const shareToOwnEmail = () => {
        if (!currentUserSummary.email) {
            toast({
                title: "Missing Email",
                description: "Your account email is not available.",
                variant: "destructive",
            });
            return;
        }

        const monthLabel = formatMonthLabel(activeMonth);
        const subject = encodeURIComponent(`My Timesheet Summary - ${monthLabel}`);
        const body = encodeURIComponent(
            [
                `Hello ${currentUserSummary.name},`,
                "",
                `Here is your timesheet summary for ${monthLabel}:`,
                `- Total Hours: ${currentUserSummary.totalHours.toFixed(2)}`,
                `- Billable Hours: ${currentUserSummary.billableHours.toFixed(2)}`,
                `- Total Entries: ${currentUserSummary.entries}`,
                "",
                "Regards,",
                "Iugale Timesheets",
            ].join("\n"),
        );
        window.location.href = `mailto:${currentUserSummary.email}?subject=${subject}&body=${body}`;
        toast({
            title: "Email Draft Opened",
            description: `Prefilled summary opened for ${currentUserSummary.email}.`,
        });
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Timesheets</h1>
                    <p className="text-muted-foreground">
                        View your own monthly timesheet summary and entries.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Button onClick={() => setIsLogTimeOpen(true)}>
                        <Plus className="mr-2 h-4 w-4" /> Log Time
                    </Button>
                    <Button variant="outline" onClick={shareToOwnEmail} disabled={!currentUserSummary.email}>
                        <Mail className="mr-2 h-4 w-4" />
                        Share to My Email
                    </Button>
                </div>
            </div>

            <div className="flex items-center gap-3">
                <div className="w-[220px]">
                    <LabelledMonthInput
                        value={activeMonth}
                        onChange={setSelectedMonth}
                    />
                </div>
                <Badge variant="outline">{formatMonthLabel(activeMonth)}</Badge>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">My Total Hours (Month)</CardTitle>
                        <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{currentUserSummary.totalHours.toFixed(2)}</div>
                        <p className="text-xs text-muted-foreground">{currentUserSummary.role.replace("_", " ")}</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Billable Hours (Month)</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{currentUserSummary.billableHours.toFixed(2)}</div>
                        <p className="text-xs text-muted-foreground">Based on billable entries</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Entries Logged (Month)</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{currentUserSummary.entries}</div>
                        <p className="text-xs text-muted-foreground">
                            Across {formatMonthLabel(activeMonth)}
                        </p>
                    </CardContent>
                </Card>
            </div>

            {isEntriesLoading ? (
                <div className="p-8 text-center text-muted-foreground">Loading timesheets...</div>
            ) : myMonthlyEntries.length === 0 ? (
                <EmptyState
                    title="No timesheets for selected month"
                    description="No timesheet entries found for your account in this month."
                    actionLabel="Log Time"
                    onAction={() => setIsLogTimeOpen(true)}
                />
            ) : (
                <Card>
                    <CardHeader>
                        <CardTitle>My Monthly Entries</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="rounded-md border">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Project</TableHead>
                                        <TableHead>Task</TableHead>
                                        <TableHead>Description</TableHead>
                                        <TableHead>Hours</TableHead>
                                        <TableHead className="text-right">Billable</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {myMonthlyEntries.map((entry) => (
                                        <TableRow key={entry.id}>
                                            <TableCell className="font-medium">
                                                {new Date(entry.startTime).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell>{entry.task?.project?.name || "-"}</TableCell>
                                            <TableCell>{entry.task?.title || "-"}</TableCell>
                                            <TableCell className="max-w-[260px] truncate">{entry.description || "-"}</TableCell>
                                            <TableCell>{formatHoursFromSeconds(entry.duration).toFixed(2)}</TableCell>
                                            <TableCell className="text-right">
                                                <Badge variant={entry.isBillable === false ? "secondary" : "outline"}>
                                                    {entry.isBillable === false ? "No" : "Yes"}
                                                </Badge>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>
            )}

            <LogTimeSheet isOpen={isLogTimeOpen} onClose={() => setIsLogTimeOpen(false)} />
        </div>
    );
}

function LabelledMonthInput({
    value,
    onChange,
}: {
    value: string;
    onChange: (value: string) => void;
}) {
    return (
        <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Month</p>
            <Input
                type="month"
                value={value}
                onChange={(event) => onChange(event.target.value)}
            />
        </div>
    );
}
