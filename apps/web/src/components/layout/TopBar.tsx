import { useEffect, useState } from "react";
import { Bell, Play, Search, Square } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";

const DEFAULT_NOTIFICATIONS = [
    {
        id: "n-1",
        title: "Task moved to In Progress",
        message: "Landing page copy review is now assigned to you.",
        href: "/tasks",
        time: "2m ago",
        unread: true,
    },
    {
        id: "n-2",
        title: "Calendar event approved",
        message: "February campaign schedule was approved by client.",
        href: "/calendar",
        time: "18m ago",
        unread: true,
    },
    {
        id: "n-3",
        title: "New estimate version created",
        message: "A new estimate draft is available for review.",
        href: "/financials/estimates",
        time: "1h ago",
        unread: false,
    },
    {
        id: "n-4",
        title: "Notice published",
        message: "Team offsite schedule has been posted on Notice Board.",
        href: "/notice-board",
        time: "Yesterday",
        unread: false,
    },
];

const SEGMENT_LABELS: Record<string, string> = {
    dashboard: "Dashboard",
    projects: "Projects",
    clients: "Clients",
    team: "Employees",
    tasks: "Tasks",
    calendar: "Marketing Calendar",
    "seo-content": "SEO Engine",
    timesheets: "Timesheets",
    leaves: "Leaves",
    financials: "Financials",
    estimates: "Estimates",
    invoices: "Invoices",
    payslips: "Payslips",
    reports: "Reports",
    engines: "Engines",
    seo: "SEO Engine",
    smm: "SMM Engine",
    website: "Website Builder Engine",
    "client-performance": "Client Performance",
    "notice-board": "Notice Board",
    approvals: "Approvals",
    admin: "Admin",
    groups: "Groups",
    notifications: "Notifications",
    settings: "Settings",
    "client-portal-preview": "Client Portal",
    auth: "Auth",
    login: "Login",
    register: "Register",
    "client-login": "Client Login",
};

function isDynamicId(segment: string): boolean {
    return (
        /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(segment) ||
        /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}-(weekly|monthly)$/i.test(segment) ||
        /^inv-|^est-|^[a-z]+-\d+/i.test(segment)
    );
}

function formatSegment(segment: string): string {
    if (SEGMENT_LABELS[segment]) return SEGMENT_LABELS[segment];
    if (isDynamicId(segment)) return "Details";
    return segment
        .split("-")
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ");
}

function getCurrentTabLabel(pathname: string): string {
    const pathSegments = pathname.split("/").filter(Boolean);
    if (pathSegments.length === 0) return "Dashboard";

    const segments = pathSegments.filter((segment) => segment !== "dashboard");
    if (segments.length === 0) return "Dashboard";

    if (segments[0] === "reports" && segments[1] === "builder") {
        return "Report Builder";
    }

    for (let index = segments.length - 1; index >= 0; index -= 1) {
        if (!isDynamicId(segments[index])) {
            return formatSegment(segments[index]);
        }
    }

    return formatSegment(segments[0]);
}

export function TopBar() {
    const location = useLocation();
    const navigate = useNavigate();
    const { toast } = useToast();
    const [isRunning, setIsRunning] = useState(false);
    const [workMode, setWorkMode] = useState<"WFO" | "WFH">("WFO");
    const [taskLink] = useState("UX Research");
    const [time, setTime] = useState(0);
    const [isModePickerOpen, setIsModePickerOpen] = useState(false);
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const [notifications, setNotifications] = useState(DEFAULT_NOTIFICATIONS);

    useEffect(() => {
        let interval: ReturnType<typeof setInterval> | undefined;
        if (isRunning) {
            interval = setInterval(() => {
                setTime((prev) => prev + 1);
            }, 1000);
        }
        return () => {
            if (interval) {
                clearInterval(interval);
            }
        };
    }, [isRunning]);

    const formatTime = (seconds: number) => {
        const h = Math.floor(seconds / 3600).toString().padStart(2, "0");
        const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, "0");
        const s = (seconds % 60).toString().padStart(2, "0");
        return `${h}:${m}:${s}`;
    };

    const startTimer = (mode: "WFO" | "WFH") => {
        setWorkMode(mode);
        setIsRunning(true);
        setIsModePickerOpen(false);
        toast({
            title: "Timer Started",
            description: `Work mode: ${mode}`,
        });
    };

    const stopTimer = () => {
        setIsRunning(false);
        setTime(0);
        toast({
            title: "Timer Stopped",
            description: `Stopped ${workMode} timer for ${taskLink}.`,
        });
    };

    const handlePrimaryClick = () => {
        if (isRunning) {
            stopTimer();
            return;
        }
        setIsModePickerOpen(true);
    };

    const openNotification = (href: string) => {
        setIsNotificationsOpen(false);
        navigate(href);
    };

    const clearNotifications = () => {
        setNotifications([]);
        toast({
            title: "Notifications Cleared",
            description: "All notifications have been removed.",
        });
    };

    const currentTabLabel = getCurrentTabLabel(location.pathname);

    return (
        <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b bg-background/95 px-6 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="hidden md:flex items-center text-lg font-semibold">
                {currentTabLabel}
            </div>

            <div className="hidden md:flex w-full max-w-md items-center gap-2">
                <div className="relative w-full">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        type="search"
                        placeholder="Search projects, tasks... (Cmd+K)"
                        className="w-full bg-background pl-8 md:w-[300px] lg:w-[400px]"
                    />
                </div>
            </div>

            <div className="flex items-center gap-4">
                <div className="hidden lg:flex items-center gap-2 rounded-lg border bg-secondary/40 px-2 py-1.5">
                    <div className="px-2 text-sm text-muted-foreground min-w-[120px]">{taskLink}</div>

                    <Button
                        size="sm"
                        variant={isRunning ? "destructive" : "default"}
                        className="h-8 min-w-[74px]"
                        onClick={handlePrimaryClick}
                    >
                        {isRunning ? (
                            <>
                                <Square className="h-3.5 w-3.5 mr-1" />
                                Stop
                            </>
                        ) : (
                            <>
                                <Play className="h-3.5 w-3.5 mr-1" />
                                Start
                            </>
                        )}
                    </Button>

                    <div className="rounded-md bg-background px-3 py-1.5 font-mono text-sm font-medium min-w-[92px] text-center">
                        {formatTime(time)}
                    </div>
                </div>

                <Button
                    variant="ghost"
                    size="icon"
                    className="relative"
                    onClick={() => setIsNotificationsOpen(true)}
                    aria-label="Open notifications"
                >
                    <Bell className="h-5 w-5" />
                    {notifications.some((item) => item.unread) ? (
                        <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-destructive ring-2 ring-background" />
                    ) : null}
                </Button>

                <div className="hidden md:block text-right mr-1">
                    <p className="text-sm font-medium leading-none">Deepak Sharma</p>
                    <p className="text-xs text-muted-foreground">deepak@agency.com</p>
                </div>

                <div className="h-8 w-8 rounded-full bg-primary/20 border border-primary text-primary flex items-center justify-center font-bold text-xs cursor-pointer">
                    DS
                </div>
            </div>

            <Sheet open={isModePickerOpen} onOpenChange={(open) => !open && setIsModePickerOpen(false)}>
                <SheetContent>
                    <SheetHeader className="mb-6">
                        <SheetTitle>Choose Work Mode</SheetTitle>
                        <SheetDescription>Select WFO or WFH to start the timer.</SheetDescription>
                    </SheetHeader>
                    <div className="grid grid-cols-2 gap-3">
                        <Button onClick={() => startTimer("WFO")}>Start as WFO</Button>
                        <Button variant="outline" onClick={() => startTimer("WFH")}>Start as WFH</Button>
                    </div>
                </SheetContent>
            </Sheet>

            <Sheet open={isNotificationsOpen} onOpenChange={(open) => !open && setIsNotificationsOpen(false)}>
                <SheetContent>
                    <SheetHeader className="mb-6">
                        <SheetTitle>Notifications</SheetTitle>
                        <SheetDescription>Click a notification to open the related screen.</SheetDescription>
                    </SheetHeader>
                    <div className="space-y-2">
                        {notifications.length === 0 ? (
                            <div className="rounded-md border p-4 text-sm text-muted-foreground">
                                No notifications.
                            </div>
                        ) : (
                            notifications.map((item) => (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => openNotification(item.href)}
                                    className="w-full rounded-md border p-3 text-left hover:bg-secondary/60 transition-colors"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <p className="text-sm font-medium leading-snug">{item.title}</p>
                                        <div className="flex items-center gap-2 shrink-0">
                                            {item.unread ? <span className="h-2 w-2 rounded-full bg-primary" /> : null}
                                            <span className="text-xs text-muted-foreground">{item.time}</span>
                                        </div>
                                    </div>
                                    <p className="mt-1 text-xs text-muted-foreground">{item.message}</p>
                                </button>
                            ))
                        )}
                    </div>
                    <div className="mt-4 border-t pt-4">
                        <Button
                            variant="outline"
                            className="w-full"
                            onClick={clearNotifications}
                            disabled={notifications.length === 0}
                        >
                            Clear Notifications
                        </Button>
                    </div>
                </SheetContent>
            </Sheet>
        </header>
    );
}
