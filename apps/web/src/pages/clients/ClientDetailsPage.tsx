import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { api } from "@/lib/api";
import { getClientExtra, setClientExtra } from "@/lib/client-extra";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { Mail, MapPin, Phone } from "lucide-react";
import { formatCurrency, usePreferredCurrency } from "@/lib/currency";

type ProjectStatus = "ACTIVE" | "ON_HOLD" | "COMPLETED" | "ARCHIVED";
type ProjectTab = "ENABLED" | "DISABLED";

interface ClientProject {
  id: string;
  name: string;
  description: string | null;
  status: ProjectStatus;
  dueDate: string | null;
  budgetAmount: number | null;
}

interface ClientDetails {
  id: string;
  companyName: string;
  industry: string | null;
  website: string | null;
  primaryContactName: string;
  primaryContactEmail: string;
  primaryContactPhone?: string | null;
  address?: string | null;
  notes?: string | null;
  projects: ClientProject[];
}

interface EditClientFormValues {
  companyName: string;
  industry: string;
  website: string;
  primaryContactName: string;
  primaryContactEmail: string;
  primaryContactPhone: string;
  address: string;
  notes: string;
}

function statusBadgeVariant(status: ProjectStatus): "default" | "destructive" | "secondary" | "outline" {
  if (status === "ACTIVE") return "default";
  if (status === "ON_HOLD") return "secondary";
  if (status === "ARCHIVED") return "destructive";
  return "outline";
}

export default function ClientDetailsPage() {
  const { clientId } = useParams();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [projectTab, setProjectTab] = useState<ProjectTab>("ENABLED");
  const [isEditingClient, setIsEditingClient] = useState(false);
  const [extraClientDetails, setExtraClientDetails] = useState<{ primaryContactPhone?: string; address?: string }>({});
  const { currency } = usePreferredCurrency();

  const { data: client, isLoading } = useQuery<ClientDetails | null>({
    queryKey: ["client", clientId],
    queryFn: async () => {
      if (!clientId) return null;
      const res = await api.get(`/clients/${clientId}`);
      return res.data as ClientDetails;
    },
    enabled: !!clientId,
  });

  const { register, handleSubmit, reset } = useForm<EditClientFormValues>({
    defaultValues: {
      companyName: "",
      industry: "",
      website: "",
      primaryContactName: "",
      primaryContactEmail: "",
      primaryContactPhone: "",
      address: "",
      notes: "",
    },
  });

  useEffect(() => {
    if (!client) return;
    const extra = getClientExtra(client.id);
    setExtraClientDetails(extra);
    reset({
      companyName: client.companyName || "",
      industry: client.industry || "",
      website: client.website || "",
      primaryContactName: client.primaryContactName || "",
      primaryContactEmail: client.primaryContactEmail || "",
      primaryContactPhone: client.primaryContactPhone || extra.primaryContactPhone || "",
      address: client.address || extra.address || "",
      notes: client.notes || "",
    });
  }, [client, reset]);

  const projectStatusMutation = useMutation({
    mutationFn: async ({ projectId, nextStatus }: { projectId: string; nextStatus: ProjectStatus }) => {
      await api.patch(`/projects/${projectId}`, { status: nextStatus });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["client", clientId] });
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      queryClient.invalidateQueries({ queryKey: ["clients"] });
    },
  });

  const updateClientMutation = useMutation({
    mutationFn: async (values: EditClientFormValues) => {
      if (!clientId) throw new Error("Client not found");
      await api.patch(`/clients/${clientId}`, {
        companyName: values.companyName,
        industry: values.industry || undefined,
        website: values.website || undefined,
        primaryContactName: values.primaryContactName,
        primaryContactEmail: values.primaryContactEmail,
        notes: values.notes || undefined,
      });
      setClientExtra(clientId, {
        primaryContactPhone: values.primaryContactPhone,
        address: values.address,
      });
      return values;
    },
    onSuccess: (values) => {
      setExtraClientDetails({
        primaryContactPhone: values.primaryContactPhone,
        address: values.address,
      });
      queryClient.invalidateQueries({ queryKey: ["client", clientId] });
      queryClient.invalidateQueries({ queryKey: ["clients"] });
      toast({
        title: "Client Updated",
        description: "Client details saved successfully.",
      });
      setIsEditingClient(false);
    },
    onError: (error: any) => {
      toast({
        title: "Update Failed",
        description: error?.response?.data?.message || "Unable to update client details.",
        variant: "destructive",
      });
    },
  });

  const projects = client?.projects || [];

  const visibleProjects = useMemo(() => {
    return projects.filter((project) => {
      if (projectTab === "ENABLED") {
        return project.status !== "ARCHIVED";
      }
      return project.status === "ARCHIVED";
    });
  }, [projects, projectTab]);

  if (isLoading) {
    return <div className="p-8 text-center text-muted-foreground">Loading client profile...</div>;
  }

  if (!client) {
    return <div className="p-8 text-center text-muted-foreground">Client not found.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground mb-2">
            <Link to="/clients" className="underline underline-offset-4">Clients</Link> / {client.companyName}
          </p>
          <h1 className="text-3xl font-bold tracking-tight">{client.companyName}</h1>
          <p className="text-muted-foreground mt-1">
            Client profile, contact details, and project controls.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline">{client.industry || "Industry not set"}</Badge>
          <Button variant="outline" onClick={() => setIsEditingClient((prev) => !prev)}>
            {isEditingClient ? "Close Edit" : "Edit Client"}
          </Button>
        </div>
      </div>

      {isEditingClient && (
        <Card>
          <CardHeader>
            <CardTitle>Edit Client Information</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit((values) => updateClientMutation.mutate(values))} className="space-y-5">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Company Name</Label>
                  <Input {...register("companyName", { required: true })} />
                </div>
                <div className="space-y-2">
                  <Label>Industry</Label>
                  <Input {...register("industry")} />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Website</Label>
                  <Input {...register("website")} placeholder="https://..." />
                </div>
                <div className="space-y-2">
                  <Label>Primary Contact Name</Label>
                  <Input {...register("primaryContactName", { required: true })} />
                </div>
                <div className="space-y-2">
                  <Label>Primary Contact Email</Label>
                  <Input type="email" {...register("primaryContactEmail", { required: true })} />
                </div>
                <div className="space-y-2">
                  <Label>Phone Number</Label>
                  <Input {...register("primaryContactPhone")} />
                </div>
                <div className="space-y-2">
                  <Label>Physical Address</Label>
                  <Input {...register("address")} />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Notes</Label>
                  <Textarea className="min-h-[120px]" {...register("notes")} />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="ghost" onClick={() => setIsEditingClient(false)}>Cancel</Button>
                <Button type="submit" disabled={updateClientMutation.isPending}>
                  {updateClientMutation.isPending ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Primary Contact</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="font-semibold">{client.primaryContactName}</div>
            <div className="text-sm text-muted-foreground mt-2 flex items-center gap-2">
              <Mail className="h-4 w-4" />
              <span>{client.primaryContactEmail}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Phone</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-muted-foreground flex items-center gap-2">
              <Phone className="h-4 w-4" />
              <span>{client.primaryContactPhone || extraClientDetails.primaryContactPhone || "Not provided"}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Physical Address</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-muted-foreground flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              <span>{client.address || extraClientDetails.address || "Not provided"}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Projects with {client.companyName}</CardTitle>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant={projectTab === "ENABLED" ? "default" : "outline"}
              onClick={() => setProjectTab("ENABLED")}
            >
              Enabled
            </Button>
            <Button
              size="sm"
              variant={projectTab === "DISABLED" ? "default" : "outline"}
              onClick={() => setProjectTab("DISABLED")}
            >
              Disabled
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {visibleProjects.length === 0 ? (
            <div className="text-sm text-muted-foreground">No projects in this tab.</div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Project</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Budget</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visibleProjects.map((project) => {
                    const isArchived = project.status === "ARCHIVED";
                    return (
                      <TableRow key={project.id}>
                        <TableCell>
                          <div className="font-medium">{project.name}</div>
                          {project.description && (
                            <div className="text-xs text-muted-foreground line-clamp-1">{project.description}</div>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant={statusBadgeVariant(project.status)}>{project.status.replace("_", " ")}</Badge>
                        </TableCell>
                        <TableCell>{project.dueDate ? new Date(project.dueDate).toLocaleDateString() : "-"}</TableCell>
                        <TableCell>{project.budgetAmount ? formatCurrency(project.budgetAmount, currency) : "-"}</TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            variant={isArchived ? "outline" : "destructive"}
                            disabled={projectStatusMutation.isPending}
                            onClick={() =>
                              projectStatusMutation.mutate({
                                projectId: project.id,
                                nextStatus: isArchived ? "ACTIVE" : "ARCHIVED",
                              })
                            }
                          >
                            {isArchived ? "Enable Project" : "Disable Project"}
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
