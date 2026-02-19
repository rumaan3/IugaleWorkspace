import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { getClientExtra } from "@/lib/client-extra";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Building2, Grid3X3, List, Mail, MapPin, Phone, Plus, Search, User } from "lucide-react";
import { CreateClientSheet } from "./CreateClientSheet";

type ClientTab = "ENABLED" | "DISABLED";
type ViewMode = "grid" | "list";

interface Client {
    id: string;
    companyName: string;
    industry: string | null;
    website: string | null;
    primaryContactName: string;
    primaryContactEmail: string;
    primaryContactPhone?: string | null;
    address?: string | null;
    _count: {
        projects: number;
    };
}

const DISABLED_CLIENTS_STORAGE_KEY = "iugale-disabled-client-ids";
const PAGE_SIZE = 8;

function safeReadDisabledClientIds(): string[] {
    try {
        const raw = localStorage.getItem(DISABLED_CLIENTS_STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : [];
    } catch {
        return [];
    }
}

function getPhone(client: Client): string {
    const extra = getClientExtra(client.id);
    return client.primaryContactPhone || extra.primaryContactPhone || "Not provided";
}

function getAddress(client: Client): string {
    const extra = getClientExtra(client.id);
    return client.address || extra.address || "Not provided";
}

export default function ClientsPage() {
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState("");
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [viewMode, setViewMode] = useState<ViewMode>("list");
    const [tab, setTab] = useState<ClientTab>("ENABLED");
    const [currentPage, setCurrentPage] = useState(1);
    const [disabledClientIds, setDisabledClientIds] = useState<string[]>(() => safeReadDisabledClientIds());

    const { data: clients = [], isLoading } = useQuery<Client[]>({
        queryKey: ["clients"],
        queryFn: async () => {
            const res = await api.get("/clients");
            return Array.isArray(res.data) ? (res.data as Client[]) : [];
        },
    });

    useEffect(() => {
        localStorage.setItem(DISABLED_CLIENTS_STORAGE_KEY, JSON.stringify(disabledClientIds));
    }, [disabledClientIds]);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery, tab, viewMode]);

    const filteredClients = useMemo(() => {
        const loweredQuery = searchQuery.toLowerCase();
        return clients
            .filter((client) => {
                const isDisabled = disabledClientIds.includes(client.id);
                const tabMatch = tab === "ENABLED" ? !isDisabled : isDisabled;
                const searchMatch =
                    client.companyName.toLowerCase().includes(loweredQuery) ||
                    client.primaryContactName.toLowerCase().includes(loweredQuery) ||
                    client.primaryContactEmail.toLowerCase().includes(loweredQuery);
                return tabMatch && searchMatch;
            })
            .sort((a, b) => a.companyName.localeCompare(b.companyName));
    }, [clients, disabledClientIds, searchQuery, tab]);

    const totalPages = Math.max(1, Math.ceil(filteredClients.length / PAGE_SIZE));

    useEffect(() => {
        if (currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [currentPage, totalPages]);

    const paginatedClients = useMemo(() => {
        const start = (currentPage - 1) * PAGE_SIZE;
        return filteredClients.slice(start, start + PAGE_SIZE);
    }, [filteredClients, currentPage]);

    const toggleClientStatus = (clientId: string) => {
        setDisabledClientIds((prev) =>
            prev.includes(clientId) ? prev.filter((id) => id !== clientId) : [...prev, clientId],
        );
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Clients</h1>
                    <p className="text-muted-foreground mt-1">
                        Manage client profiles, status tabs, and project portfolios.
                    </p>
                </div>
                <Button className="gap-2" onClick={() => setIsCreateOpen(true)}>
                    <Plus className="h-4 w-4" />
                    New Client
                </Button>
            </div>

            <div className="flex flex-wrap items-center gap-3">
                <Button variant={tab === "ENABLED" ? "default" : "outline"} onClick={() => setTab("ENABLED")}>
                    Enabled
                </Button>
                <Button variant={tab === "DISABLED" ? "default" : "outline"} onClick={() => setTab("DISABLED")}>
                    Disabled
                </Button>
                <div className="h-5 w-px bg-border" />
                <div className="relative flex-1 min-w-[260px] max-w-md">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search clients..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-9"
                    />
                </div>
                <div className="flex items-center gap-1 border rounded-md p-1">
                    <Button
                        variant={viewMode === "grid" ? "secondary" : "ghost"}
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => setViewMode("grid")}
                    >
                        <Grid3X3 className="h-4 w-4" />
                    </Button>
                    <Button
                        variant={viewMode === "list" ? "secondary" : "ghost"}
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => setViewMode("list")}
                    >
                        <List className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            {isLoading ? (
                <div className="flex items-center justify-center h-64">
                    <div className="text-muted-foreground">Loading clients...</div>
                </div>
            ) : filteredClients.length === 0 ? (
                <Card>
                    <CardContent className="flex flex-col items-center justify-center h-64">
                        <div className="text-center">
                            <h3 className="text-lg font-semibold mb-2">No clients found</h3>
                            <p className="text-muted-foreground mb-4">
                                {searchQuery
                                    ? "Try adjusting your search query"
                                    : tab === "ENABLED"
                                        ? "No enabled clients yet"
                                        : "No disabled clients yet"}
                            </p>
                            {tab === "ENABLED" && (
                                <Button onClick={() => setIsCreateOpen(true)}>
                                    <Plus className="h-4 w-4 mr-2" />
                                    Add Client
                                </Button>
                            )}
                        </div>
                    </CardContent>
                </Card>
            ) : viewMode === "grid" ? (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {paginatedClients.map((client) => {
                        const isDisabled = disabledClientIds.includes(client.id);
                        return (
                            <Card
                                key={client.id}
                                className="hover:shadow-lg transition-shadow cursor-pointer"
                                onClick={() => navigate(`/clients/${client.id}`)}
                            >
                                <CardHeader className="pb-3">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="space-y-1">
                                            <CardTitle className="text-lg flex items-center gap-2">
                                                <Building2 className="h-5 w-5 text-muted-foreground" />
                                                {client.companyName}
                                            </CardTitle>
                                            <p className="text-sm text-muted-foreground">{client.industry || "Industry not set"}</p>
                                        </div>
                                        <Badge variant={isDisabled ? "secondary" : "outline"}>
                                            {isDisabled ? "Disabled" : "Enabled"}
                                        </Badge>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    <div className="space-y-2 text-sm">
                                        <div className="flex items-center gap-2 text-muted-foreground">
                                            <User className="h-4 w-4" />
                                            <span>{client.primaryContactName}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-muted-foreground">
                                            <Mail className="h-4 w-4" />
                                            <span>{client.primaryContactEmail}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-muted-foreground">
                                            <Phone className="h-4 w-4" />
                                            <span>{getPhone(client)}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-muted-foreground">
                                            <MapPin className="h-4 w-4" />
                                            <span className="line-clamp-1">{getAddress(client)}</span>
                                        </div>
                                    </div>

                                    <div className="pt-2 border-t flex items-center justify-between text-sm">
                                        <span className="text-muted-foreground">Projects</span>
                                        <span className="font-semibold bg-secondary px-2 py-1 rounded-md">
                                            {client._count.projects}
                                        </span>
                                    </div>

                                    <Button
                                        variant={isDisabled ? "outline" : "destructive"}
                                        size="sm"
                                        className="w-full"
                                        onClick={(event) => {
                                            event.stopPropagation();
                                            toggleClientStatus(client.id);
                                        }}
                                    >
                                        {isDisabled ? "Enable Client" : "Disable Client"}
                                    </Button>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            ) : (
                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Company</TableHead>
                                <TableHead>Contact</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead>Phone</TableHead>
                                <TableHead>Address</TableHead>
                                <TableHead>Projects</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {paginatedClients.map((client) => {
                                const isDisabled = disabledClientIds.includes(client.id);
                                return (
                                    <TableRow
                                        key={client.id}
                                        className="cursor-pointer"
                                        onClick={() => navigate(`/clients/${client.id}`)}
                                    >
                                        <TableCell className="font-medium">{client.companyName}</TableCell>
                                        <TableCell>{client.primaryContactName}</TableCell>
                                        <TableCell>{client.primaryContactEmail}</TableCell>
                                        <TableCell>{getPhone(client)}</TableCell>
                                        <TableCell className="max-w-[220px] truncate">{getAddress(client)}</TableCell>
                                        <TableCell>{client._count.projects}</TableCell>
                                        <TableCell>
                                            <Badge variant={isDisabled ? "secondary" : "outline"}>
                                                {isDisabled ? "Disabled" : "Enabled"}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button
                                                size="sm"
                                                variant={isDisabled ? "outline" : "destructive"}
                                                onClick={(event) => {
                                                    event.stopPropagation();
                                                    toggleClientStatus(client.id);
                                                }}
                                            >
                                                {isDisabled ? "Enable" : "Disable"}
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </div>
            )}

            {filteredClients.length > 0 && (
                <div className="flex items-center justify-between border-t pt-4">
                    <p className="text-sm text-muted-foreground">
                        Page {currentPage} of {totalPages} • {filteredClients.length} client{filteredClients.length > 1 ? "s" : ""}
                    </p>
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={currentPage <= 1}
                            onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                        >
                            Previous
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={currentPage >= totalPages}
                            onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                        >
                            Next
                        </Button>
                    </div>
                </div>
            )}

            <CreateClientSheet isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} />
        </div>
    );
}
