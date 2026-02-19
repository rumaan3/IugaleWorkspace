import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { getProjectTypes, getProjectUiMeta } from "@/lib/project-config";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Grid3X3, List, Plus, Search, Users } from "lucide-react";
import { CreateProjectSheet } from "./CreateProjectSheet";

type ProjectStatus = "ACTIVE" | "ON_HOLD" | "COMPLETED" | "ARCHIVED";
type ViewMode = "grid" | "list";
type ProjectTab = "ENABLED" | "DISABLED";

interface Project {
  id: string;
  name: string;
  category: string | null;
  description: string | null;
  status: ProjectStatus;
  budgetAmount: number | null;
  startDate: string | null;
  dueDate: string | null;
  client: {
    id: string;
    companyName: string;
  } | null;
  _count: {
    tasks: number;
    projectMembers: number;
  };
}

interface ProjectsResponse {
  data: Project[];
  total: number;
}

const PAGE_SIZE = 10;

const statusColors: Record<ProjectStatus, string> = {
  ACTIVE: "bg-green-100 text-green-800 border-green-200",
  ON_HOLD: "bg-yellow-100 text-yellow-800 border-yellow-200",
  COMPLETED: "bg-blue-100 text-blue-800 border-blue-200",
  ARCHIVED: "bg-gray-100 text-gray-800 border-gray-200",
};

const statusLabels: Record<ProjectStatus, string> = {
  ACTIVE: "Active",
  ON_HOLD: "On Hold",
  COMPLETED: "Completed",
  ARCHIVED: "Archived",
};

export default function ProjectsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [tab, setTab] = useState<ProjectTab>("ENABLED");
  const [typeFilter, setTypeFilter] = useState<string>("ALL");
  const [currentPage, setCurrentPage] = useState(1);

  const { data, isLoading } = useQuery<ProjectsResponse>({
    queryKey: ["projects", "all"],
    queryFn: async () => {
      const res = await api.get("/projects", { params: { page: 1, limit: 500 } });
      return res.data as ProjectsResponse;
    },
  });

  const updateProjectMutation = useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: Partial<Project> }) => {
      await api.patch(`/projects/${id}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      queryClient.invalidateQueries({ queryKey: ["client"] });
      queryClient.invalidateQueries({ queryKey: ["clients"] });
    },
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, tab, typeFilter, viewMode]);

  const projects = data?.data || [];

  const effectiveProjectTypes = useMemo(() => {
    const fromProjects = projects
      .map((project) => project.category)
      .filter((category): category is string => typeof category === "string" && category.trim().length > 0);
    return Array.from(new Set([...getProjectTypes(), ...fromProjects]));
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const loweredQuery = searchQuery.toLowerCase();
    return projects
      .filter((project) => {
        const tabMatch = tab === "ENABLED" ? project.status !== "ARCHIVED" : project.status === "ARCHIVED";
        const typeMatch = typeFilter === "ALL" ? true : project.category === typeFilter;
        const searchMatch =
          project.name.toLowerCase().includes(loweredQuery) ||
          (project.client?.companyName || "").toLowerCase().includes(loweredQuery) ||
          (project.category || "").toLowerCase().includes(loweredQuery);
        return tabMatch && typeMatch && searchMatch;
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [projects, searchQuery, tab, typeFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredProjects.length / PAGE_SIZE));

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedProjects = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredProjects.slice(start, start + PAGE_SIZE);
  }, [filteredProjects, currentPage]);

  const updateStatus = (projectId: string, nextStatus: ProjectStatus) => {
    updateProjectMutation.mutate({ id: projectId, payload: { status: nextStatus } });
  };

  const toggleDisable = (project: Project) => {
    updateStatus(project.id, project.status === "ARCHIVED" ? "ACTIVE" : "ARCHIVED");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Projects</h1>
          <p className="text-muted-foreground mt-1">
            Manage type, status, assignment model, and ownership across projects.
          </p>
        </div>
        <Button className="gap-2" onClick={() => setIsCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          New Project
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

        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search projects..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            className="pl-9"
          />
        </div>

        <div className="w-[220px]">
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by project type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Project Types</SelectItem>
              {effectiveProjectTypes.map((typeName) => (
                <SelectItem key={typeName} value={typeName}>{typeName}</SelectItem>
              ))}
            </SelectContent>
          </Select>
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
          <div className="text-muted-foreground">Loading projects...</div>
        </div>
      ) : filteredProjects.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center h-64">
            <div className="text-center">
              <h3 className="text-lg font-semibold mb-2">No projects found</h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery ? "Try adjusting your search query" : "Create your first project to get started"}
              </p>
              <Button onClick={() => setIsCreateOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Project
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : viewMode === "list" ? (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Project</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Employees</TableHead>
                <TableHead>Managers</TableHead>
                <TableHead>Assigned To</TableHead>
                <TableHead>Client</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedProjects.map((project) => {
                const meta = getProjectUiMeta(project.id);
                const managerText = meta?.managerNames?.length
                  ? meta.managerNames.join(", ")
                  : "Not set";
                const assignmentText = meta?.assignmentMode === "GROUP"
                  ? meta.assignedGroup || "Group"
                  : meta?.assignedEmployees?.length
                    ? `${meta.assignedEmployees.length} Employees`
                    : "Employees";

                return (
                  <TableRow key={project.id}>
                    <TableCell>
                      <button
                        className="text-left font-medium underline decoration-dotted underline-offset-4"
                        onClick={() => navigate(`/projects/${project.id}`)}
                      >
                        {project.name}
                      </button>
                    </TableCell>
                    <TableCell>{project.category || "Not set"}</TableCell>
                    <TableCell>
                      <Select
                        value={project.status}
                        onValueChange={(value) => updateStatus(project.id, value as ProjectStatus)}
                      >
                        <SelectTrigger className="h-8 w-[140px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ACTIVE">Active</SelectItem>
                          <SelectItem value="ON_HOLD">On Hold</SelectItem>
                          <SelectItem value="COMPLETED">Completed</SelectItem>
                          <SelectItem value="ARCHIVED">Archived</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>{project._count.projectMembers}</TableCell>
                    <TableCell className="max-w-[180px] truncate" title={managerText}>{managerText}</TableCell>
                    <TableCell className="max-w-[150px] truncate" title={assignmentText}>{assignmentText}</TableCell>
                    <TableCell>{project.client?.companyName || "Internal"}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant={project.status === "ARCHIVED" ? "outline" : "destructive"}
                        onClick={() => toggleDisable(project)}
                        disabled={updateProjectMutation.isPending}
                      >
                        {project.status === "ARCHIVED" ? "Enable" : "Disable"}
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {paginatedProjects.map((project) => {
            const meta = getProjectUiMeta(project.id);
            const managerCount = meta?.managerNames?.length || 0;
            const assignmentLabel = meta?.assignmentMode === "GROUP"
              ? `Group: ${meta.assignedGroup || "Not set"}`
              : `Employees: ${meta?.assignedEmployees?.length || 0}`;

            return (
              <Card key={project.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="space-y-1">
                    <CardTitle className="text-lg">{project.name}</CardTitle>
                    <p className="text-sm text-muted-foreground">{project.client?.companyName || "Internal"}</p>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex items-center gap-2">
                    <Badge className={statusColors[project.status]}>{statusLabels[project.status]}</Badge>
                    <Badge variant="secondary">{project.category || "No Type"}</Badge>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Users className="h-4 w-4" />
                    <span>{project._count.projectMembers} Employees</span>
                  </div>
                  <p className="text-muted-foreground">Managers: {managerCount}</p>
                  <p className="text-muted-foreground line-clamp-1">{assignmentLabel}</p>
                  <div className="pt-2 flex items-center gap-2">
                    <Button size="sm" variant="outline" onClick={() => navigate(`/projects/${project.id}`)}>Open</Button>
                    <Button
                      size="sm"
                      variant={project.status === "ARCHIVED" ? "outline" : "destructive"}
                      onClick={() => toggleDisable(project)}
                      disabled={updateProjectMutation.isPending}
                    >
                      {project.status === "ARCHIVED" ? "Enable" : "Disable"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {filteredProjects.length > 0 && (
        <div className="flex items-center justify-between border-t pt-4 text-sm">
          <div className="text-muted-foreground">
            Page {currentPage} of {totalPages} • {filteredProjects.length} project{filteredProjects.length > 1 ? "s" : ""}
          </div>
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

      <CreateProjectSheet isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} />
    </div>
  );
}
