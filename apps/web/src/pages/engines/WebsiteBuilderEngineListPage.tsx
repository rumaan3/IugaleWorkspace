import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { readWebsiteEngineVersionStore, saveWebsiteClientVersion, type WebsiteEngineVersion } from "@/lib/website-engine-versions";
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

function isActiveProject(status: string): boolean {
  const normalized = status.toUpperCase();
  if (normalized.includes("ARCHIVED")) return false;
  if (normalized.includes("DISABLED")) return false;
  if (normalized.includes("INACTIVE")) return false;
  return true;
}

function findLatestVersion(versions: WebsiteEngineVersion[]): WebsiteEngineVersion | null {
  if (versions.length === 0) return null;
  return versions.reduce((latest, current) => {
    const latestTime = new Date(latest.createdAt).getTime();
    const currentTime = new Date(current.createdAt).getTime();
    return currentTime > latestTime ? current : latest;
  }, versions[0]);
}

function formatDate(value: string | null): string {
  if (!value) return "Not saved";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "Not saved";
  return parsed.toLocaleString();
}

const PAGE_SIZE = 10;

export default function WebsiteBuilderEngineListPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [versionStore, setVersionStore] = useState<Record<string, WebsiteEngineVersion[]>>({});
  const [isNewWorkspaceDialogOpen, setIsNewWorkspaceDialogOpen] = useState(false);
  const [newWorkspaceClientId, setNewWorkspaceClientId] = useState("");
  const [newWorkspaceProjectId, setNewWorkspaceProjectId] = useState("");
  const [newWorkspaceVersion] = useState("0.1");

  useEffect(() => {
    const refreshVersionStore = () => setVersionStore(readWebsiteEngineVersionStore());
    refreshVersionStore();
    window.addEventListener("storage", refreshVersionStore);
    return () => window.removeEventListener("storage", refreshVersionStore);
  }, []);

  const { data: clients = [] } = useQuery<ApiClient[]>({
    queryKey: ["clients", "website-engine-list"],
    queryFn: async () => {
      const res = await api.get("/clients");
      const payload = res.data as ApiClient[] | { data?: ApiClient[] };
      if (Array.isArray(payload)) return payload;
      return Array.isArray(payload?.data) ? payload.data : [];
    },
  });

  const { data: projects = [] } = useQuery<ApiProject[]>({
    queryKey: ["projects", "website-engine-list"],
    queryFn: async () => {
      const res = await api.get("/projects", { params: { page: 1, limit: 500 } });
      const payload = res.data as ApiProject[] | { data?: ApiProject[] };
      if (Array.isArray(payload)) return payload;
      return Array.isArray(payload?.data) ? payload.data : [];
    },
  });

  const rows = useMemo(() => {
    const activeProjectCounts: Record<string, number> = {};
    projects.forEach((project) => {
      const clientId = project.client?.id || "";
      if (!clientId) return;
      if (!isActiveProject(project.status || "ACTIVE")) return;
      activeProjectCounts[clientId] = (activeProjectCounts[clientId] || 0) + 1;
    });

    return clients.map((client) => {
      const versions = versionStore[client.id] || [];
      const latestVersion = findLatestVersion(versions);
      return {
        ...client,
        activeProjects: activeProjectCounts[client.id] || 0,
        versionCount: versions.length,
        latestVersionName: latestVersion?.name || "Not saved",
        latestVersionDate: latestVersion?.createdAt || null,
      };
    });
  }, [clients, projects, versionStore]);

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
    const selectedClient = clients.find((client) => client.id === resolvedWorkspaceClientId);
    if (!selectedClient) return;

    const clientVersions = versionStore[resolvedWorkspaceClientId] || [];
    if (clientVersions.length === 0) {
      saveWebsiteClientVersion(resolvedWorkspaceClientId, selectedClient.companyName, newWorkspaceVersion);
      setVersionStore(readWebsiteEngineVersionStore());
    }

    const searchParams = new URLSearchParams();
    if (resolvedWorkspaceProjectId) searchParams.set("projectId", resolvedWorkspaceProjectId);
    searchParams.set("version", newWorkspaceVersion);
    navigate(`/engines/website/${resolvedWorkspaceClientId}?${searchParams.toString()}`);
    closeNewWorkspaceDialog();
  };

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return rows;
    return rows.filter((row) => {
      return (
        row.companyName.toLowerCase().includes(query) ||
        (row.industry || "").toLowerCase().includes(query) ||
        row.latestVersionName.toLowerCase().includes(query)
      );
    });
  }, [rows, search]);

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
          <h1 className="text-3xl font-bold tracking-tight">Website Builder Engine</h1>
          <p className="text-muted-foreground mt-1">
            List view of clients for AI website generation with version tracking.
          </p>
        </div>
        <Button onClick={openNewWorkspaceDialog}>New Website Builder Workspace</Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Website Builder Client List</CardTitle>
          <CardDescription>Open a client to launch the website builder workspace.</CardDescription>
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
                  <TableHead>Versions</TableHead>
                  <TableHead>Latest Version</TableHead>
                  <TableHead>Updated</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedRows.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>{row.companyName}</TableCell>
                    <TableCell>{row.industry || "Not set"}</TableCell>
                    <TableCell>{row.activeProjects}</TableCell>
                    <TableCell>{row.versionCount}</TableCell>
                    <TableCell>{row.latestVersionName}</TableCell>
                    <TableCell>{formatDate(row.latestVersionDate)}</TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant="outline" onClick={() => navigate(`/engines/website/${row.id}`)}>
                        Open
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredRows.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground">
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
            <h2 className="text-lg font-semibold">Create Website Builder Workspace</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Select client and project to begin a new website builder workspace. Initial version starts at 0.1.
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
                Create Website Builder Workspace
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
