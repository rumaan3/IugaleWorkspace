import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search } from "lucide-react";

interface ApiClient {
  id: string;
  companyName: string;
  industry?: string | null;
}

interface ApiProject {
  id: string;
  name: string;
  status?: string | null;
  client?: {
    id?: string;
  } | null;
}

interface EngineClientListPageProps {
  engineLabel: string;
  description: string;
  basePath: string;
}

const PAGE_SIZE = 10;

function isActiveProject(status: string): boolean {
  const normalized = status.toUpperCase();
  if (normalized.includes("ARCHIVED")) return false;
  if (normalized.includes("DISABLED")) return false;
  if (normalized.includes("INACTIVE")) return false;
  return true;
}

export function EngineClientListPage({ engineLabel, description, basePath }: EngineClientListPageProps) {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [isNewWorkspaceDialogOpen, setIsNewWorkspaceDialogOpen] = useState(false);
  const [newWorkspaceClientId, setNewWorkspaceClientId] = useState("");
  const [newWorkspaceProjectId, setNewWorkspaceProjectId] = useState("");
  const [newWorkspaceVersion] = useState("0.1");

  const { data: clients = [] } = useQuery<ApiClient[]>({
    queryKey: ["clients", "engine-list", engineLabel],
    queryFn: async () => {
      const res = await api.get("/clients");
      const payload = res.data as ApiClient[] | { data?: ApiClient[] };
      if (Array.isArray(payload)) return payload;
      return Array.isArray(payload?.data) ? payload.data : [];
    },
  });

  const { data: projects = [] } = useQuery<ApiProject[]>({
    queryKey: ["projects", "engine-list", engineLabel],
    queryFn: async () => {
      const res = await api.get("/projects", { params: { page: 1, limit: 500 } });
      const payload = res.data as ApiProject[] | { data?: ApiProject[] };
      if (Array.isArray(payload)) return payload;
      return Array.isArray(payload?.data) ? payload.data : [];
    },
  });

  const rows = useMemo(() => {
    const counts: Record<string, number> = {};
    projects.forEach((project) => {
      const clientId = project.client?.id || "";
      if (!clientId) return;
      if (!isActiveProject(project.status || "ACTIVE")) return;
      counts[clientId] = (counts[clientId] || 0) + 1;
    });

    return clients.map((client) => ({
      ...client,
      activeProjects: counts[client.id] || 0,
    }));
  }, [clients, projects]);

  const resolvedWorkspaceClientId = newWorkspaceClientId || clients[0]?.id || "";

  const newWorkspaceProjects = useMemo(() => {
    if (!resolvedWorkspaceClientId) return [];
    return projects.filter((project) => {
      return project.client?.id === resolvedWorkspaceClientId && isActiveProject(project.status || "ACTIVE");
    });
  }, [resolvedWorkspaceClientId, projects]);

  const resolvedWorkspaceProjectId = useMemo(() => {
    if (newWorkspaceProjects.length === 0) return "";
    if (newWorkspaceProjectId && newWorkspaceProjects.some((project) => project.id === newWorkspaceProjectId)) {
      return newWorkspaceProjectId;
    }
    return newWorkspaceProjects[0].id;
  }, [newWorkspaceProjectId, newWorkspaceProjects]);

  const openNewWorkspaceDialog = () => {
    setNewWorkspaceClientId((prev) => prev || clients[0]?.id || "");
    setIsNewWorkspaceDialogOpen(true);
  };

  const closeNewWorkspaceDialog = () => {
    setIsNewWorkspaceDialogOpen(false);
  };

  const createWorkspace = () => {
    if (!resolvedWorkspaceClientId) return;
    const searchParams = new URLSearchParams();
    if (resolvedWorkspaceProjectId) searchParams.set("projectId", resolvedWorkspaceProjectId);
    searchParams.set("version", newWorkspaceVersion);
    navigate(`${basePath}/${resolvedWorkspaceClientId}?${searchParams.toString()}`);
    closeNewWorkspaceDialog();
  };

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return rows;
    return rows.filter((row) => {
      return (
        row.companyName.toLowerCase().includes(query) ||
        (row.industry || "").toLowerCase().includes(query)
      );
    });
  }, [rows, search]);

  const workspaceTypeName = useMemo(() => {
    const stripped = engineLabel.replace(/\s*Engine$/i, "").trim();
    return stripped || engineLabel;
  }, [engineLabel]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE));
  const effectivePage = Math.min(currentPage, totalPages);

  const paginatedRows = useMemo(() => {
    const startIndex = (effectivePage - 1) * PAGE_SIZE;
    return filteredRows.slice(startIndex, startIndex + PAGE_SIZE);
  }, [effectivePage, filteredRows]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{engineLabel}</h1>
          <p className="text-muted-foreground mt-1">{description}</p>
        </div>
        <Button onClick={openNewWorkspaceDialog}>New {workspaceTypeName} Workspace</Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{engineLabel} Client List</CardTitle>
          <CardDescription>Open a client to launch the engine workspace.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search clients..."
              className="pl-9"
            />
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Client</TableHead>
                  <TableHead>Industry</TableHead>
                  <TableHead>Active Projects</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedRows.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>{row.companyName}</TableCell>
                    <TableCell>{row.industry || "Not set"}</TableCell>
                    <TableCell>{row.activeProjects}</TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant="outline" onClick={() => navigate(`${basePath}/${row.id}`)}>
                        Open
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredRows.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground">
                      No clients found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Showing {filteredRows.length === 0 ? 0 : (effectivePage - 1) * PAGE_SIZE + 1}
              {" - "}
              {Math.min(effectivePage * PAGE_SIZE, filteredRows.length)} of {filteredRows.length}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((prev) => Math.max(1, Math.min(prev, totalPages) - 1))}
                disabled={effectivePage === 1}
              >
                Previous
              </Button>
              <span className="text-sm text-muted-foreground">
                Page {effectivePage} / {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((prev) => Math.min(totalPages, Math.min(prev, totalPages) + 1))}
                disabled={effectivePage === totalPages}
              >
                Next
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {isNewWorkspaceDialogOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
          onClick={closeNewWorkspaceDialog}
        >
          <div
            className="w-full max-w-2xl rounded-xl border bg-background p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 className="text-lg font-semibold">Create {workspaceTypeName} Workspace</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Select client and project to create a new workspace. Initial version starts at 0.1.
            </p>

            <div className="mt-4 grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label>Client</Label>
                <Select
                  value={resolvedWorkspaceClientId}
                  onValueChange={(value) => {
                    setNewWorkspaceClientId(value);
                    setNewWorkspaceProjectId("");
                  }}
                >
                  <SelectTrigger><SelectValue placeholder="Select client" /></SelectTrigger>
                  <SelectContent>
                    {clients.map((client) => (
                      <SelectItem key={client.id} value={client.id}>{client.companyName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Project</Label>
                <Select
                  value={resolvedWorkspaceProjectId || undefined}
                  onValueChange={setNewWorkspaceProjectId}
                  disabled={newWorkspaceProjects.length === 0}
                >
                  <SelectTrigger><SelectValue placeholder="Select project" /></SelectTrigger>
                  <SelectContent>
                    {newWorkspaceProjects.map((project) => (
                      <SelectItem key={project.id} value={project.id}>{project.name}</SelectItem>
                    ))}
                    {newWorkspaceProjects.length === 0 && (
                      <SelectItem value="none" disabled>No active projects</SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Version</Label>
                <Input value={newWorkspaceVersion} readOnly />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <Button variant="outline" onClick={closeNewWorkspaceDialog}>Cancel</Button>
              <Button onClick={createWorkspace} disabled={!resolvedWorkspaceClientId}>
                Create {workspaceTypeName} Workspace
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
