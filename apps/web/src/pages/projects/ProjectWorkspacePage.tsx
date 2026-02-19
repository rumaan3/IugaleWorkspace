import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import {
  History,
  FolderOpen,
  Sparkles,
  MoreVertical,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { formatCurrency, usePreferredCurrency } from "@/lib/currency";

const credentials = [
  { service: "WordPress Admin", username: "admin@acme", updatedAt: "2 days ago", owner: "Sarah" },
  { service: "Meta Business", username: "marketing@acme", updatedAt: "4 days ago", owner: "Emily" },
  { service: "Google Search Console", username: "seo@acme", updatedAt: "1 week ago", owner: "Mike" },
];

const activity = [
  { actor: "Sarah Chen", action: "Updated brand colors", category: "Brand Kit", time: "Today, 10:32 AM" },
  { actor: "Emily Davis", action: "Sent weekly calendar for approval", category: "Schedule", time: "Today, 09:10 AM" },
  { actor: "Mike Ross", action: "Added hosting credentials", category: "Credential", time: "Yesterday, 05:14 PM" },
];

type WorkspaceTab =
  | "overview"
  | "brand-kit"
  | "credentials"
  | "content"
  | "tasks"
  | "files"
  | "logs"
  | "financials";

interface WorkspaceProject {
  id: string;
  name: string;
  status?: string;
  category?: string | null;
  client?: {
    companyName?: string;
  } | null;
}

export default function ProjectWorkspacePage() {
  const { projectId } = useParams();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("overview");
  const [isCredentialOpen, setIsCredentialOpen] = useState(false);
  const [isBrandKitOpen, setIsBrandKitOpen] = useState(false);
  const [isLogFilterOpen, setIsLogFilterOpen] = useState(false);
  const [isBrandKitMenuOpen, setIsBrandKitMenuOpen] = useState(false);
  const brandKitMenuRef = useRef<HTMLDivElement | null>(null);
  const { currency } = usePreferredCurrency();

  const { data: project } = useQuery<WorkspaceProject | null>({
    queryKey: ["project", projectId, "workspace"],
    queryFn: async () => {
      if (!projectId) return null;
      const res = await api.get(`/projects/${projectId}`);
      return res.data as WorkspaceProject;
    },
    enabled: !!projectId,
  });

  useEffect(() => {
    setIsBrandKitMenuOpen(false);
  }, [activeTab]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!isBrandKitMenuOpen) return;
      const target = event.target as Node;
      if (brandKitMenuRef.current && !brandKitMenuRef.current.contains(target)) {
        setIsBrandKitMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isBrandKitMenuOpen]);

  const projectName = project?.name || `Project ${projectId?.slice(0, 8) || ""}`;
  const projectStatus = (project?.status || "ACTIVE").replace("_", " ");
  const projectType = project?.category || "Project";

  const toastCrud = (action: "Create" | "Update" | "Delete", tabLabel: string) => {
    toast({
      title: `${action} ${tabLabel}`,
      description: `${action} action opened for ${tabLabel} (UI-only).`,
    });
  };

  const openBrandKitEditor = () => {
    setIsBrandKitMenuOpen(false);
    setIsBrandKitOpen(true);
  };

  const deleteBrandKit = () => {
    setIsBrandKitMenuOpen(false);
    toast({
      title: "Delete Brand Kit",
      description: "Brand kit delete flow triggered (UI-only).",
      variant: "destructive",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{projectName}</h1>
          <p className="text-muted-foreground mt-1">
            Project ID: <span className="font-mono">{projectId}</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge>{projectType}</Badge>
          <Badge variant="outline">{projectStatus}</Badge>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as WorkspaceTab)} className="space-y-4">
        <TabsList className="flex flex-wrap h-auto">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="brand-kit">Brand Kit</TabsTrigger>
          <TabsTrigger value="credentials">Credentials</TabsTrigger>
          <TabsTrigger value="content">Content Calendar</TabsTrigger>
          <TabsTrigger value="tasks">Tasks</TabsTrigger>
          <TabsTrigger value="files">Files</TabsTrigger>
          <TabsTrigger value="logs">Logs</TabsTrigger>
          <TabsTrigger value="financials">Financials</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Workspace Type</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="font-semibold">SEO Content Engine</div>
                <p className="text-xs text-muted-foreground mt-1">Includes versioning + AI draft pipeline</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Team Members</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="font-semibold">5 assigned</div>
                <p className="text-xs text-muted-foreground mt-1">Skills: SEO, Design, Content</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Client Approval</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="font-semibold">Pending Weekly Approval</div>
                <p className="text-xs text-muted-foreground mt-1">Deadline: Friday 6:00 PM</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="brand-kit" className="space-y-4">
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => toastCrud("Create", "Brand Kit")}>
              <Plus className="h-4 w-4 mr-2" /> Create
            </Button>
            <div ref={brandKitMenuRef} className="relative">
              <Button
                variant="outline"
                size="icon"
                className="h-9 w-9"
                onClick={() => setIsBrandKitMenuOpen((prev) => !prev)}
                aria-label="Brand kit options"
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
              {isBrandKitMenuOpen && (
                <div className="absolute right-0 mt-2 w-36 rounded-md border bg-background p-1 shadow-md z-20">
                  <Button variant="ghost" className="w-full justify-start" onClick={openBrandKitEditor}>
                    <Pencil className="h-4 w-4 mr-2" /> Edit
                  </Button>
                  <Button
                    variant="ghost"
                    className="w-full justify-start text-destructive hover:text-destructive"
                    onClick={deleteBrandKit}
                  >
                    <Trash2 className="h-4 w-4 mr-2" /> Delete
                  </Button>
                </div>
              )}
            </div>
            <span className="sr-only">Brand Kit CRUD</span>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Brand Identity</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p>Primary: #1E3A8A</p>
                <p>Secondary: #10B981</p>
                <p>Font Pair: Manrope + Source Serif</p>
                <p>Voice: Professional, concise, outcome-focused</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Social Handles</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p>Instagram: @acmegrowth</p>
                <p>LinkedIn: Acme Growth Pvt Ltd</p>
                <p>X: @acme_growth</p>
                <p>YouTube: Acme Marketing Lab</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="credentials" className="space-y-4">
          <TabCrudActions
            tabLabel="Credentials"
            onCreate={() => setIsCredentialOpen(true)}
            onUpdate={() => toastCrud("Update", "Credentials")}
            onDelete={() => toastCrud("Delete", "Credentials")}
          />
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Client Credentials Vault</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {credentials.map((item) => (
                <div key={item.service} className="rounded-md border p-3 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">{item.service}</p>
                    <p className="text-xs text-muted-foreground">{item.username}</p>
                  </div>
                  <div className="text-right text-xs text-muted-foreground">
                    <p>{item.updatedAt}</p>
                    <p>by {item.owner}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="content" className="space-y-4">
          <TabCrudActions
            tabLabel="Content Calendar"
            onCreate={() => toastCrud("Create", "Content Calendar")}
            onUpdate={() => toastCrud("Update", "Content Calendar")}
            onDelete={() => toastCrud("Delete", "Content Calendar")}
          />
          <Card>
            <CardHeader>
              <CardTitle className="text-base">SMM + SEO Content Pipeline</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p>
                Draft {"->"} Internal Review {"->"} Client Approval {"->"} Calendar Schedule {"->"} Task Auto-Creation
              </p>
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary">Edit / Preview Drawer</Badge>
                <Badge variant="secondary">SERP Preview</Badge>
                <Badge variant="secondary">Version History</Badge>
                <Badge variant="secondary">Approval Snapshot</Badge>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tasks" className="space-y-4">
          <TabCrudActions
            tabLabel="Tasks"
            onCreate={() => toastCrud("Create", "Tasks")}
            onUpdate={() => toastCrud("Update", "Tasks")}
            onDelete={() => toastCrud("Delete", "Tasks")}
          />
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Task Board Hook</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Inner project task board placeholder. Kanban, unassigned queue, and lifecycle metrics are available from the main Tasks module.
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="files" className="space-y-4">
          <TabCrudActions
            tabLabel="Files"
            onCreate={() => toastCrud("Create", "Files")}
            onUpdate={() => toastCrud("Update", "Files")}
            onDelete={() => toastCrud("Delete", "Files")}
          />
          <Card>
            <CardHeader>
              <CardTitle className="text-base">File Library (UI Only)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="rounded-md border border-dashed h-40 flex items-center justify-center text-sm text-muted-foreground">
                <FolderOpen className="h-4 w-4 mr-2" />
                Drag files, briefs, final assets, and references
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="logs" className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <Button variant="outline" onClick={() => setIsLogFilterOpen(true)}>
              <History className="h-4 w-4 mr-2" />
              Filter Logs
            </Button>
            <TabCrudActions
              tabLabel="Logs"
              onCreate={() => toastCrud("Create", "Logs")}
              onUpdate={() => toastCrud("Update", "Logs")}
              onDelete={() => toastCrud("Delete", "Logs")}
            />
          </div>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Project Activity Logs</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {activity.map((item, idx) => (
                <div key={idx} className="rounded-md border p-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{item.action}</p>
                    <p className="text-xs text-muted-foreground">{item.actor}</p>
                  </div>
                  <div className="text-right">
                    <Badge variant="outline">{item.category}</Badge>
                    <p className="text-xs text-muted-foreground mt-1">{item.time}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="financials" className="space-y-4">
          <TabCrudActions
            tabLabel="Financials"
            onCreate={() => toastCrud("Create", "Financials")}
            onUpdate={() => toastCrud("Update", "Financials")}
            onDelete={() => toastCrud("Delete", "Financials")}
          />
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Financial Snapshot</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-3 text-sm">
              <div>
                <p className="text-muted-foreground">Budget</p>
                <p className="font-semibold">{formatCurrency(24000, currency)}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Billed</p>
                <p className="font-semibold">{formatCurrency(12800, currency)}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Pending</p>
                <p className="font-semibold">{formatCurrency(5400, currency)}</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Sheet open={isCredentialOpen} onOpenChange={(open) => !open && setIsCredentialOpen(false)}>
        <SheetContent>
          <SheetHeader className="mb-6">
            <SheetTitle>Add Credential</SheetTitle>
            <SheetDescription>Non-functional secure vault UI.</SheetDescription>
          </SheetHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Service</Label>
              <Input placeholder="e.g. Meta Business Suite" />
            </div>
            <div className="space-y-2">
              <Label>Username / Email</Label>
              <Input placeholder="name@client.com" />
            </div>
            <div className="space-y-2">
              <Label>Password</Label>
              <Input type="password" placeholder="••••••••" />
            </div>
            <Button className="w-full">Save Credential</Button>
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={isBrandKitOpen} onOpenChange={(open) => !open && setIsBrandKitOpen(false)}>
        <SheetContent className="w-[430px] sm:w-[580px]">
          <SheetHeader className="mb-6">
            <SheetTitle>Brand Kit Editor</SheetTitle>
            <SheetDescription>UI-only form for PRD brand context inputs.</SheetDescription>
          </SheetHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Primary Color</Label>
                <Input defaultValue="#1E3A8A" />
              </div>
              <div className="space-y-2">
                <Label>Secondary Color</Label>
                <Input defaultValue="#10B981" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Target Audience</Label>
              <Textarea placeholder="Audience profile, buying stage, demographics..." />
            </div>
            <div className="space-y-2">
              <Label>Brand Voice</Label>
              <Textarea placeholder="Tone, vocabulary rules, prohibited claims..." />
            </div>
            <Button className="w-full">
              <Sparkles className="h-4 w-4 mr-2" />
              Save Brand Context
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={isLogFilterOpen} onOpenChange={(open) => !open && setIsLogFilterOpen(false)}>
        <SheetContent>
          <SheetHeader className="mb-6">
            <SheetTitle>Log Filters</SheetTitle>
            <SheetDescription>Filter activity by actor/date/action/category.</SheetDescription>
          </SheetHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Employee</Label>
              <Input placeholder="Search employee..." />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Input placeholder="Task / Content / Credential / Financial" />
            </div>
            <div className="space-y-2">
              <Label>Date Range</Label>
              <Input placeholder="Last 7 days" />
            </div>
            <Button className="w-full">Apply Filters</Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

function TabCrudActions({
  tabLabel,
  onCreate,
  onUpdate,
  onDelete,
}: {
  tabLabel: string;
  onCreate: () => void;
  onUpdate: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex items-center justify-end gap-2">
      <Button variant="outline" size="sm" onClick={onCreate}>
        <Plus className="h-4 w-4 mr-2" /> Create
      </Button>
      <Button variant="outline" size="sm" onClick={onUpdate}>
        <Pencil className="h-4 w-4 mr-2" /> Update
      </Button>
      <Button variant="destructive" size="sm" onClick={onDelete}>
        <Trash2 className="h-4 w-4 mr-2" /> Delete
      </Button>
      <span className="sr-only">{tabLabel} CRUD</span>
    </div>
  );
}
