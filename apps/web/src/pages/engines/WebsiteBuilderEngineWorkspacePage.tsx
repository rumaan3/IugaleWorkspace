import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { api } from "@/lib/api";
import { readWebsiteEngineVersionStore, saveWebsiteClientVersion, type WebsiteEngineVersion } from "@/lib/website-engine-versions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Sparkles, X } from "lucide-react";
import { SkillsMultiSelect } from "../team/SkillsMultiSelect";

interface ApiClient {
  id: string;
  companyName: string;
}

interface ApiProject {
  id: string;
  name: string;
  status?: string | null;
  client?: { id?: string } | null;
}

const DESIGN_REQUIREMENT_OPTIONS = [
  "Other",
  "Minimal",
  "Modern",
  "Corporate",
  "Luxury",
  "Playful",
  "High Conversion",
  "Storytelling",
  "Portfolio Style",
];

const FONT_REQUIREMENT_OPTIONS = [
  "Other",
  "Sans-serif",
  "Serif",
  "Display Font",
  "Monospace",
  "Google Fonts",
  "High Readability",
  "Bold Headlines",
  "Accessible Typography",
];

export default function WebsiteBuilderEngineWorkspacePage() {
  const { clientId: routeClientId } = useParams();
  const [searchParams] = useSearchParams();
  const requestedVersion = searchParams.get("version") || "";
  const requestedProjectId = searchParams.get("projectId") || "";
  const [versionStore, setVersionStore] = useState<Record<string, WebsiteEngineVersion[]>>(() => readWebsiteEngineVersionStore());
  const [activeVersionName, setActiveVersionName] = useState(requestedVersion || "Draft");
  const [isSaveVersionDialogOpen, setIsSaveVersionDialogOpen] = useState(false);
  const [pendingVersionName, setPendingVersionName] = useState("");
  const [versionNameError, setVersionNameError] = useState("");
  const [logoAttachmentSlots, setLogoAttachmentSlots] = useState([0]);
  const [imageAttachmentSlots, setImageAttachmentSlots] = useState([0]);
  const [knowledgeAttachmentSlots, setKnowledgeAttachmentSlots] = useState([0]);
  const [fontAttachmentSlots, setFontAttachmentSlots] = useState([0]);
  const [selectedDesignRequirements, setSelectedDesignRequirements] = useState<string[]>([]);
  const [selectedFontRequirements, setSelectedFontRequirements] = useState<string[]>([]);
  const [designOtherRequirement, setDesignOtherRequirement] = useState("");
  const [fontOtherName, setFontOtherName] = useState("");
  const [fontOtherNames, setFontOtherNames] = useState<string[]>([]);
  const [selectedBrandColors, setSelectedBrandColors] = useState<string[]>(["#4f46e5"]);
  const [combinedInputsPrompt, setCombinedInputsPrompt] = useState("");

  const { data: clients = [] } = useQuery<ApiClient[]>({
    queryKey: ["clients", "website-engine-workspace"],
    queryFn: async () => {
      const res = await api.get("/clients");
      const payload = res.data as ApiClient[] | { data?: ApiClient[] };
      if (Array.isArray(payload)) return payload;
      return Array.isArray(payload?.data) ? payload.data : [];
    },
  });

  const { data: projects = [] } = useQuery<ApiProject[]>({
    queryKey: ["projects", "website-engine-workspace"],
    queryFn: async () => {
      const res = await api.get("/projects", { params: { page: 1, limit: 500 } });
      const payload = res.data as ApiProject[] | { data?: ApiProject[] };
      if (Array.isArray(payload)) return payload;
      return Array.isArray(payload?.data) ? payload.data : [];
    },
  });

  const resolvedClientId = routeClientId || clients[0]?.id || "new";

  const versions = useMemo(() => {
    if (!resolvedClientId || resolvedClientId === "new") return [];
    return versionStore[resolvedClientId] || [];
  }, [resolvedClientId, versionStore]);

  const currentVersion = useMemo(() => {
    if (versions.some((version) => version.name === activeVersionName)) return activeVersionName;
    return versions[0]?.name || requestedVersion || "Draft";
  }, [activeVersionName, requestedVersion, versions]);

  const resolvedProjectId = useMemo(() => {
    if (!requestedProjectId) return "";
    const exists = projects.some((project) => project.id === requestedProjectId && project.client?.id === resolvedClientId);
    return exists ? requestedProjectId : "";
  }, [projects, requestedProjectId, resolvedClientId]);

  const selectedProjectName = useMemo(() => {
    if (!resolvedProjectId) return "Not selected";
    const selectedProject = projects.find((project) => project.id === resolvedProjectId);
    return selectedProject?.name || "Not selected";
  }, [projects, resolvedProjectId]);

  const selectedClientName = useMemo(() => {
    if (resolvedClientId === "new") return "New Client Workspace";
    return clients.find((client) => client.id === resolvedClientId)?.companyName || "Unknown Client";
  }, [clients, resolvedClientId]);

  const openSaveVersionDialog = () => {
    if (!resolvedClientId || resolvedClientId === "new") {
      window.alert("Select a client before saving a new version.");
      return;
    }
    setPendingVersionName(`v${versions.length + 1}`);
    setVersionNameError("");
    setIsSaveVersionDialogOpen(true);
  };

  const closeSaveVersionDialog = () => {
    setIsSaveVersionDialogOpen(false);
    setPendingVersionName("");
    setVersionNameError("");
  };

  const saveNewVersion = () => {
    const trimmedVersionName = pendingVersionName.trim();
    if (!trimmedVersionName) {
      setVersionNameError("Version name is required.");
      return;
    }
    const updatedVersions = saveWebsiteClientVersion(resolvedClientId, selectedClientName, trimmedVersionName);
    setVersionStore((prev) => ({ ...prev, [resolvedClientId]: updatedVersions }));
    setActiveVersionName(trimmedVersionName);
    closeSaveVersionDialog();
  };

  const addAttachmentSlot = (type: "logo" | "images" | "knowledge" | "fonts") => {
    if (type === "logo") {
      setLogoAttachmentSlots((prev) => [...prev, prev.length]);
      return;
    }
    if (type === "images") {
      setImageAttachmentSlots((prev) => [...prev, prev.length]);
      return;
    }
    if (type === "fonts") {
      setFontAttachmentSlots((prev) => [...prev, prev.length]);
      return;
    }
    setKnowledgeAttachmentSlots((prev) => [...prev, prev.length]);
  };

  const addCustomFontName = () => {
    const trimmed = fontOtherName.trim();
    if (!trimmed) return;
    if (fontOtherNames.includes(trimmed)) {
      setFontOtherName("");
      return;
    }
    setFontOtherNames((prev) => [...prev, trimmed]);
    setFontOtherName("");
  };

  const removeCustomFontName = (fontName: string) => {
    setFontOtherNames((prev) => prev.filter((entry) => entry !== fontName));
  };

  const addColorSlot = () => {
    setSelectedBrandColors((prev) => [...prev, "#000000"]);
  };

  const updateColorAt = (index: number, color: string) => {
    setSelectedBrandColors((prev) => prev.map((entry, entryIndex) => (entryIndex === index ? color : entry)));
  };

  const removeColorAt = (index: number) => {
    setSelectedBrandColors((prev) => {
      if (prev.length === 1) return prev;
      return prev.filter((_, entryIndex) => entryIndex !== index);
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground mb-1">
            <Link to="/engines/website" className="underline underline-offset-4">Website Builder List</Link> / Workspace
          </p>
          <h1 className="text-3xl font-bold tracking-tight">Website Builder Engine</h1>
          <p className="text-muted-foreground mt-1">
            Build and automate website structure with uploaded assets, client inputs, and AI prompt.
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            Client: {selectedClientName} | Project: {selectedProjectName}
          </p>
        </div>
        <Badge>{currentVersion}</Badge>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Website Inputs & Attachments</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Logo Attachments</Label>
                <Button type="button" variant="outline" size="sm" onClick={() => addAttachmentSlot("logo")}>
                  <Plus className="h-4 w-4 mr-1" />
                  Add
                </Button>
              </div>
              <div className="space-y-2">
                {logoAttachmentSlots.map((slot) => (
                  <Input key={`logo-${slot}`} type="file" />
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Brand Image Attachments</Label>
                <Button type="button" variant="outline" size="sm" onClick={() => addAttachmentSlot("images")}>
                  <Plus className="h-4 w-4 mr-1" />
                  Add
                </Button>
              </div>
              <div className="space-y-2">
                {imageAttachmentSlots.map((slot) => (
                  <Input key={`image-${slot}`} type="file" />
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Knowledge Base Attachments</Label>
                <Button type="button" variant="outline" size="sm" onClick={() => addAttachmentSlot("knowledge")}>
                  <Plus className="h-4 w-4 mr-1" />
                  Add
                </Button>
              </div>
              <div className="space-y-2">
                {knowledgeAttachmentSlots.map((slot) => (
                  <Input key={`knowledge-${slot}`} type="file" />
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label>Website Requirements</Label>
              <Textarea placeholder="Pages, sections, forms, integrations, design style, conversion goals..." />
            </div>
            <div className="space-y-2">
              <Label>Design Requirements</Label>
              <SkillsMultiSelect
                value={selectedDesignRequirements}
                onChange={setSelectedDesignRequirements}
                options={DESIGN_REQUIREMENT_OPTIONS}
                placeholder="Select design requirements"
              />
              {selectedDesignRequirements.includes("Other") && (
                <Textarea
                  value={designOtherRequirement}
                  onChange={(event) => setDesignOtherRequirement(event.target.value)}
                  placeholder="Type custom design requirements"
                />
              )}
            </div>
            <div className="space-y-2">
              <Label>Font Requirements</Label>
              <SkillsMultiSelect
                value={selectedFontRequirements}
                onChange={setSelectedFontRequirements}
                options={FONT_REQUIREMENT_OPTIONS}
                placeholder="Select font requirements"
              />
              {selectedFontRequirements.includes("Other") && (
                <div className="space-y-2 rounded-md border p-3">
                  <Label>Other Font Name</Label>
                  <div className="flex gap-2">
                    <Input
                      value={fontOtherName}
                      onChange={(event) => setFontOtherName(event.target.value)}
                      placeholder="Type font name"
                    />
                    <Button type="button" variant="outline" onClick={addCustomFontName}>
                      Add
                    </Button>
                  </div>
                  {fontOtherNames.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {fontOtherNames.map((fontName) => (
                        <Badge key={fontName} variant="secondary" className="flex items-center gap-1">
                          {fontName}
                          <button type="button" onClick={() => removeCustomFontName(fontName)} aria-label={`Remove ${fontName}`}>
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label>Font File Attachments (.ttf, .otf, .woff, .woff2)</Label>
                      <Button type="button" variant="outline" size="sm" onClick={() => addAttachmentSlot("fonts")}>
                        <Plus className="h-4 w-4 mr-1" />
                        Add
                      </Button>
                    </div>
                    <div className="space-y-2">
                      {fontAttachmentSlots.map((slot) => (
                        <Input
                          key={`font-${slot}`}
                          type="file"
                          multiple
                          accept=".ttf,.otf,.woff,.woff2,font/ttf,font/otf,font/woff,font/woff2"
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="space-y-2">
              <Label>Colour Requirements</Label>
              <div className="space-y-2 rounded-md border p-3">
                <div className="flex items-center justify-between">
                  <Label>Choose Brand Colours</Label>
                  <Button type="button" variant="outline" size="sm" onClick={addColorSlot}>
                    <Plus className="h-4 w-4 mr-1" />
                    Add
                  </Button>
                </div>
                <div className="space-y-2">
                  {selectedBrandColors.map((color, index) => (
                    <div key={`${color}-${index}`} className="flex items-center gap-2">
                      <Input
                        type="color"
                        value={color}
                        onChange={(event) => updateColorAt(index, event.target.value)}
                        className="h-10 w-16 p-1"
                      />
                      <Input
                        value={color.toUpperCase()}
                        readOnly
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeColorAt(index)}
                        disabled={selectedBrandColors.length === 1}
                        aria-label="Remove colour"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">AI Website Generation</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Client Inputs and Prompt</Label>
              <Textarea
                className="min-h-[180px]"
                value={combinedInputsPrompt}
                onChange={(event) => setCombinedInputsPrompt(event.target.value)}
                placeholder="Add all context in one place: email notes, call notes, WhatsApp or online messages, and your test prompt for AI website generation."
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button>
                <Sparkles className="h-4 w-4 mr-2" />
                Generate Website with AI
              </Button>
              <Button variant="outline" onClick={openSaveVersionDialog}>Save as New Version</Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {isSaveVersionDialogOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
          onClick={closeSaveVersionDialog}
        >
          <div
            className="w-full max-w-md rounded-xl border bg-background p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 className="text-lg font-semibold">Save as New Version</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              What is the name of that version that should be saved?
            </p>
            <div className="mt-4 space-y-2">
              <Label htmlFor="new-version-name">Version Name</Label>
              <Input
                id="new-version-name"
                value={pendingVersionName}
                onChange={(event) => {
                  setPendingVersionName(event.target.value);
                  if (versionNameError) setVersionNameError("");
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    saveNewVersion();
                  }
                }}
                placeholder="Example: Homepage Revamp v2"
                autoFocus
              />
              {versionNameError && (
                <p className="text-sm text-red-500">{versionNameError}</p>
              )}
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <Button variant="outline" onClick={closeSaveVersionDialog}>Cancel</Button>
              <Button onClick={saveNewVersion}>Save Version</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
