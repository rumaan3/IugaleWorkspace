import { useState } from "react";
import type React from "react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
    LayoutDashboard,
    FolderKanban,
    CheckSquare,
    Users,
    Calendar,
    Settings,
    Building2,
    ChevronLeft,
    ChevronRight,
    LogOut,
    Clock,
    Plane,
    FileText,
    Receipt,
    Banknote,
    BarChart,
    Pin,
    Bell,
    UserCog,
    ClipboardCheck,
    Megaphone,
    Globe,
} from "lucide-react";

interface NavLinkItem {
    label: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Projects", href: "/projects", icon: FolderKanban },
    { label: "Tasks", href: "/tasks", icon: CheckSquare },
    { label: "Marketing Calendar", href: "/calendar", icon: Calendar },
    { label: "Employees", href: "/team", icon: Users },
    { label: "Clients", href: "/clients", icon: Building2 },
    { label: "Timesheets", href: "/timesheets", icon: Clock },
    { label: "Leaves", href: "/leaves", icon: Plane },
    { label: "Estimates", href: "/financials/estimates", icon: FileText },
    { label: "Invoices", href: "/financials/invoices", icon: Receipt },
    { label: "Payslips", href: "/financials/payslips", icon: Banknote },
    { label: "Reports", href: "/reports", icon: BarChart },
    { label: "Approvals", href: "/approvals", icon: ClipboardCheck },
    { label: "Notice Board", href: "/notice-board", icon: Pin },
] satisfies NavLinkItem[];

const ADMIN_ITEMS = [
    { label: "Groups", href: "/admin/groups", icon: UserCog },
    { label: "Notifications", href: "/admin/notifications", icon: Bell },
    { label: "Client Portal", href: "/client-portal-preview", icon: Users },
    { label: "SEO Engine", href: "/engines/seo", icon: FileText },
    { label: "SMM Engine", href: "/engines/smm", icon: Megaphone },
    { label: "Website Builder", href: "/engines/website", icon: Globe },
    { label: "Client Stats", href: "/reports/client-performance", icon: BarChart },
    { label: "Settings", href: "/settings", icon: Settings },
] satisfies NavLinkItem[];

export function Sidebar() {
    const [collapsed, setCollapsed] = useState(false);
    const location = useLocation();

    return (
        <aside
            className={cn(
                "flex flex-col border-r bg-card transition-all duration-300",
                collapsed ? "w-16" : "w-64"
            )}
        >
            {/* Header */}
            <div className="flex h-16 items-center border-b px-4">
                {!collapsed && (
                    <span className="text-lg font-bold tracking-tight text-primary">
                        Iugale
                    </span>
                )}
                <Button
                    variant="ghost"
                    size="icon"
                    className="ml-auto"
                    onClick={() => setCollapsed(!collapsed)}
                >
                    {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
                </Button>
            </div>

            {/* Navigation */}
            <div className="flex-1 overflow-y-auto py-4">
                <nav className="grid gap-1 px-2">
                    {NAV_ITEMS.map((item) => (
                        <NavItem
                            key={item.href}
                            item={item}
                            collapsed={collapsed}
                            active={location.pathname === item.href || location.pathname.startsWith(`${item.href}/`)}
                        />
                    ))}

                    <div className="my-4 border-t border-border/50" />

                    {ADMIN_ITEMS.map((item) => (
                        <NavItem
                            key={item.href}
                            item={item}
                            collapsed={collapsed}
                            active={location.pathname === item.href || location.pathname.startsWith(`${item.href}/`)}
                        />
                    ))}
                </nav>
            </div>

            {/* Footer */}
            <div className="border-t p-2">
                <Button
                    variant="ghost"
                    className={cn(
                        "w-full justify-start text-muted-foreground hover:bg-destructive/10 hover:text-destructive",
                        collapsed ? "justify-center px-2" : "px-4"
                    )}
                    onClick={() => {
                        localStorage.removeItem("token");
                        window.location.href = "/auth/login";
                    }}
                >
                    <LogOut className="h-4 w-4" />
                    {!collapsed && <span className="ml-2">Logout</span>}
                </Button>
            </div>
        </aside>
    );
}

function NavItem({ item, collapsed, active }: { item: NavLinkItem, collapsed: boolean, active: boolean }) {
    return (
        <Link
            to={item.href}
            className={cn(
                "flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors",
                active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                collapsed && "justify-center px-2"
            )}
        >
            <item.icon className="h-4 w-4" />
            {!collapsed && <span className="ml-3">{item.label}</span>}
        </Link>
    );
}
