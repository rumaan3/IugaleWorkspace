import { Component, ReactNode, useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { Activity, BarChart, Copy, DollarSign, FileText, Link2, Mail, Pencil, Sparkles, Trash2, Users } from "lucide-react";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

type ClientTrack = "SEO_CLIENT" | "SOCIAL_MEDIA_CLIENT" | "HYBRID_CLIENT";
type ReportType =
  | "SEO"
  | "SMM"
  | "SOCIAL_MEDIA_REPORT"
  | "SOCIAL_MEDIA_MANAGEMENT"
  | "WORDPRESS"
  | "SOFTWARE_DEVELOPMENT"
  | "GRAPHIC_DESIGN"
  | "UI_UX_DESIGN"
  | "OTHER";

interface ReportMetricField {
  key: string;
  label: string;
  placeholder: string;
}

interface ApiClient {
  id: string;
  companyName: string;
  primaryContactEmail?: string | null;
}

interface ApiProject {
  id: string;
  name: string;
  category?: string | null;
  status?: string | null;
  client?: {
    id?: string;
    companyName?: string;
  } | null;
}

interface ApiTask {
  id: string;
  title: string;
  status?: string;
  assignee?: {
    id?: string;
    name?: string | null;
  } | null;
  project?: {
    id?: string;
    name?: string;
  } | null;
}

interface ReportProjectRow {
  id: string;
  name: string;
  type: string;
  status: string;
  clientId: string;
  clientName: string;
  included: boolean;
}

interface ReportTaskRow {
  id: string;
  title: string;
  status: string;
  assigneeName: string;
  projectId: string;
  projectName: string;
}

interface SavedReport {
  id: string;
  title: string;
  clientId: string;
  clientTrack: ClientTrack;
  reportType: ReportType;
  reportPeriod: string;
  objectives: string;
  wins: string;
  blockers: string;
  nextActions: string;
  metrics: Record<string, string>;
  aiPrompt: string;
  aiDraft: string;
  emailInput: string;
  callInput: string;
  whatsappInput: string;
  includedProjectIds: string[];
  includedTaskIds: string[];
}

const EMPTY_CLIENTS: ApiClient[] = [];
const EMPTY_PROJECTS: ApiProject[] = [];
const EMPTY_TASKS: ApiTask[] = [];

function safeText(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim().length > 0 ? value : fallback;
}

const REPORT_TYPE_LABELS: Record<ReportType, string> = {
  SEO: "SEO Report",
  SMM: "SMM Report",
  SOCIAL_MEDIA_REPORT: "Social Media Report",
  SOCIAL_MEDIA_MANAGEMENT: "Social Media Management Report",
  WORDPRESS: "WordPress Report",
  SOFTWARE_DEVELOPMENT: "Software Development Report",
  GRAPHIC_DESIGN: "Graphic Design Report",
  UI_UX_DESIGN: "UI/UX Design Report",
  OTHER: "Other Tasks Report",
};

const TRACK_LABELS: Record<ClientTrack, string> = {
  SEO_CLIENT: "SEO Client",
  SOCIAL_MEDIA_CLIENT: "Social Media Client",
  HYBRID_CLIENT: "Hybrid Client",
};

const SEO_FIELDS: ReportMetricField[] = [
  { key: "organicSessions", label: "Organic Sessions", placeholder: "e.g. 42,300" },
  { key: "impressions", label: "Search Impressions", placeholder: "e.g. 1,230,000" },
  { key: "avgPosition", label: "Average Position", placeholder: "e.g. 12.4" },
  { key: "ctr", label: "CTR", placeholder: "e.g. 3.8%" },
  { key: "keywordsTop10", label: "Keywords in Top 10", placeholder: "e.g. 78" },
  { key: "backlinks", label: "New Backlinks", placeholder: "e.g. 42" },
  { key: "technicalFixes", label: "Technical Fixes Completed", placeholder: "e.g. 18" },
  { key: "conversions", label: "SEO Conversions", placeholder: "e.g. 312 leads" },
];

const SMM_FIELDS: ReportMetricField[] = [
  { key: "reach", label: "Total Reach", placeholder: "e.g. 540,000" },
  { key: "impressions", label: "Total Impressions", placeholder: "e.g. 1,200,000" },
  { key: "engagementRate", label: "Engagement Rate", placeholder: "e.g. 5.2%" },
  { key: "followerGrowth", label: "Follower Growth", placeholder: "e.g. +2,450" },
  { key: "postsPublished", label: "Posts Published", placeholder: "e.g. 42" },
  { key: "reelsPublished", label: "Reels Published", placeholder: "e.g. 16" },
  { key: "storyCompletion", label: "Story Completion Rate", placeholder: "e.g. 38%" },
  { key: "leadsFromSocial", label: "Leads from Social", placeholder: "e.g. 121" },
];

const DELIVERY_FIELDS: ReportMetricField[] = [
  { key: "deliverables", label: "Deliverables Completed", placeholder: "e.g. 12/14" },
  { key: "qualityScore", label: "Quality Score", placeholder: "e.g. 9/10" },
  { key: "turnaround", label: "Average Turnaround", placeholder: "e.g. 2.4 days" },
  { key: "approvals", label: "Client Approvals", placeholder: "e.g. 94%" },
];

const REPORT_TYPE_PRIORITY: ReportType[] = [
  "SEO",
  "SMM",
  "GRAPHIC_DESIGN",
  "UI_UX_DESIGN",
  "WORDPRESS",
  "SOFTWARE_DEVELOPMENT",
  "SOCIAL_MEDIA_MANAGEMENT",
  "SOCIAL_MEDIA_REPORT",
  "OTHER",
];

function getMetricFields(reportType: ReportType): ReportMetricField[] {
  if (reportType === "SEO") return SEO_FIELDS;
  if (reportType === "SMM" || reportType === "SOCIAL_MEDIA_REPORT" || reportType === "SOCIAL_MEDIA_MANAGEMENT") {
    return SMM_FIELDS;
  }
  return DELIVERY_FIELDS;
}

function normalizeReportTypeFromProjectType(projectType: string): ReportType {
  const value = projectType.toLowerCase();
  if (value.includes("seo")) return "SEO";
  if (value.includes("smm") || value.includes("social")) return "SMM";
  if (value.includes("graphic")) return "GRAPHIC_DESIGN";
  if (value.includes("ui") || value.includes("ux")) return "UI_UX_DESIGN";
  if (value.includes("wordpress") || value === "wp") return "WORDPRESS";
  if (value.includes("software") || value.includes("development") || value.includes("dev")) return "SOFTWARE_DEVELOPMENT";
  return "OTHER";
}

function isActiveProjectStatus(status: string): boolean {
  const normalized = status.toUpperCase();
  if (normalized.includes("ARCHIVED")) return false;
  if (normalized.includes("DISABLED")) return false;
  if (normalized.includes("INACTIVE")) return false;
  if (normalized.includes("ON HOLD")) return false;
  if (normalized.includes("ON_HOLD")) return false;
  return true;
}

function buildRecommendations(reportType: ReportType): string[] {
  if (reportType === "SEO") {
    return [
      "Push keyword clusters with positions 8-20 to page-1 via internal links and intent refresh.",
      "Prioritize technical fixes impacting crawl budget and indexing consistency.",
      "Scale winning content templates for high-converting queries.",
    ];
  }
  if (reportType === "SMM" || reportType === "SOCIAL_MEDIA_REPORT" || reportType === "SOCIAL_MEDIA_MANAGEMENT") {
    return [
      "Replicate top-performing hooks and first-3-second patterns across short-form formats.",
      "Increase reel-first publishing ratio and align with high-engagement posting windows.",
      "Boost best-performing organic assets with paid spend for better CAC efficiency.",
    ];
  }
  return [
    "Reduce revision cycles with tighter acceptance criteria and clearer handoff notes.",
    "Convert repeated requests into reusable templates and componentized workflows.",
    "Track effort by task category to improve margin visibility and planning.",
  ];
}

function newReportId(): string {
  return `report-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

function currentMonthValue(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function normalizeMonthValue(value: string): string {
  return /^\d{4}-\d{2}$/.test(value) ? value : currentMonthValue();
}

function areProjectRowsEqual(a: ReportProjectRow[], b: ReportProjectRow[]): boolean {
  if (a === b) return true;
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    const left = a[i];
    const right = b[i];
    if (
      left.id !== right.id ||
      left.name !== right.name ||
      left.type !== right.type ||
      left.status !== right.status ||
      left.clientId !== right.clientId ||
      left.clientName !== right.clientName ||
      left.included !== right.included
    ) {
      return false;
    }
  }
  return true;
}

function ReportBuilderDetailsContent() {
  const { reportId } = useParams();
  const { toast } = useToast();
  const [savedReports, setSavedReports] = useState<SavedReport[]>([]);
  const [selectedSavedReportId, setSelectedSavedReportId] = useState("NEW");

  const [clientId, setClientId] = useState("");
  const [clientTrack, setClientTrack] = useState<ClientTrack>("HYBRID_CLIENT");
  const [reportType, setReportType] = useState<ReportType>("SEO");
  const [reportPeriod, setReportPeriod] = useState(currentMonthValue());
  const [reportTitle, setReportTitle] = useState("");
  const [objectives, setObjectives] = useState("");
  const [wins, setWins] = useState("");
  const [blockers, setBlockers] = useState("");
  const [nextActions, setNextActions] = useState("");
  const [metrics, setMetrics] = useState<Record<string, string>>({});
  const [emailInput, setEmailInput] = useState("");
  const [callInput, setCallInput] = useState("");
  const [whatsappInput, setWhatsappInput] = useState("");
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiDraft, setAiDraft] = useState("");

  const [projectRows, setProjectRows] = useState<ReportProjectRow[]>([]);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [editProjectName, setEditProjectName] = useState("");
  const [editProjectType, setEditProjectType] = useState("");
  const [editProjectStatus, setEditProjectStatus] = useState("");

  const [includedTaskIds, setIncludedTaskIds] = useState<string[]>([]);

  const [isShareOpen, setIsShareOpen] = useState(false);
  const [shareEmail, setShareEmail] = useState("");
  const [shareSubject, setShareSubject] = useState("");
  const [shareBody, setShareBody] = useState("");
  const [publicLink, setPublicLink] = useState("");

  const { data: clientsData = EMPTY_CLIENTS } = useQuery<ApiClient[]>({
    queryKey: ["clients", "report-builder"],
    queryFn: async () => {
      const res = await api.get("/clients");
      const payload = res.data as ApiClient[] | { data?: ApiClient[] };
      if (Array.isArray(payload)) return payload;
      return Array.isArray(payload?.data) ? payload.data : [];
    },
  });

  const { data: projectsData = EMPTY_PROJECTS } = useQuery<ApiProject[]>({
    queryKey: ["projects", "report-builder"],
    queryFn: async () => {
      const res = await api.get("/projects", { params: { page: 1, limit: 500 } });
      const payload = res.data as ApiProject[] | { data?: ApiProject[] };
      if (Array.isArray(payload)) return payload;
      return Array.isArray(payload?.data) ? payload.data : [];
    },
  });

  const { data: tasksData = EMPTY_TASKS } = useQuery<ApiTask[]>({
    queryKey: ["tasks", "report-builder"],
    queryFn: async () => {
      const res = await api.get("/tasks");
      const payload = res.data as ApiTask[] | { data?: ApiTask[] };
      if (Array.isArray(payload)) return payload;
      return Array.isArray(payload?.data) ? payload.data : [];
    },
  });

  useEffect(() => {
    if (!clientId && clientsData.length > 0) {
      setClientId(clientsData[0].id);
    }
  }, [clientId, clientsData]);

  useEffect(() => {
    const normalized = projectsData
      .map((project) => {
        const projectId = safeText(project?.id, "");
        return {
          id: projectId,
          name: safeText(project?.name, "Untitled Project"),
          type: safeText(project?.category, "Not set"),
          status: safeText(project?.status, "ACTIVE").replace("_", " "),
          clientId: safeText(project?.client?.id, ""),
          clientName: safeText(project?.client?.companyName, "Internal"),
          included: clientId ? project?.client?.id === clientId : true,
        };
      })
      .filter((row) => row.id.length > 0);
    setProjectRows((prev) => (areProjectRowsEqual(prev, normalized) ? prev : normalized));
  }, [projectsData, clientId]);

  const clientOptions = useMemo(() => {
    if (clientsData.length > 0) return clientsData;
    return [{ id: "fallback-client", companyName: "Default Client", primaryContactEmail: "client@example.com" }];
  }, [clientsData]);

  const safeSelectedSavedReportId = useMemo(() => {
    if (selectedSavedReportId === "NEW") return "NEW";
    return savedReports.some((report) => report.id === selectedSavedReportId)
      ? selectedSavedReportId
      : "NEW";
  }, [selectedSavedReportId, savedReports]);

  const safeClientId = useMemo(() => {
    if (clientOptions.length === 0) return "";
    return clientOptions.some((client) => client.id === clientId)
      ? clientId
      : clientOptions[0].id;
  }, [clientId, clientOptions]);

  useEffect(() => {
    if (safeClientId && safeClientId !== clientId) {
      setClientId(safeClientId);
    }
  }, [safeClientId, clientId]);

  useEffect(() => {
    if (safeSelectedSavedReportId !== selectedSavedReportId) {
      setSelectedSavedReportId(safeSelectedSavedReportId);
    }
  }, [safeSelectedSavedReportId, selectedSavedReportId]);

  useEffect(() => {
    if (!reportPeriod) {
      setReportPeriod(currentMonthValue());
      return;
    }
    const normalized = normalizeMonthValue(reportPeriod);
    if (normalized !== reportPeriod) {
      setReportPeriod(normalized);
    }
  }, [reportPeriod]);

  const selectedClient = useMemo(
    () => clientOptions.find((client) => client.id === safeClientId) || clientOptions[0],
    [safeClientId, clientOptions],
  );

  const activeClientServiceTypes = useMemo<ReportType[]>(() => {
    const rows = projectRows.filter((row) => row.clientId === safeClientId && isActiveProjectStatus(row.status));
    const set = new Set<ReportType>();
    rows.forEach((row) => {
      set.add(normalizeReportTypeFromProjectType(row.type));
    });
    if (set.size === 0) set.add("OTHER");
    return Array.from(set);
  }, [projectRows, safeClientId]);

  const autoReportType = useMemo<ReportType>(() => {
    for (const type of REPORT_TYPE_PRIORITY) {
      if (activeClientServiceTypes.includes(type)) return type;
    }
    return "OTHER";
  }, [activeClientServiceTypes]);

  useEffect(() => {
    setReportType(autoReportType);
  }, [autoReportType]);

  const generateButtonLabel = `Generate ${REPORT_TYPE_LABELS[autoReportType]} with AI`;

  const metricFields = useMemo(() => getMetricFields(autoReportType), [autoReportType]);

  const projectById = useMemo(() => {
    const map: Record<string, ReportProjectRow> = {};
    projectRows.forEach((row) => {
      map[row.id] = row;
    });
    return map;
  }, [projectRows]);

  const activeProjectIds = useMemo(
    () => projectRows.filter((row) => row.included).map((row) => row.id),
    [projectRows],
  );

  const taskRows = useMemo<ReportTaskRow[]>(() => {
    return tasksData
      .map((task) => ({
        id: safeText(task?.id, ""),
        title: safeText(task?.title, "Untitled Task"),
        status: safeText(task?.status, "TODO").replace("_", " "),
        assigneeName: safeText(task?.assignee?.name, "Unassigned"),
        projectId: safeText(task?.project?.id, ""),
        projectName: safeText(task?.project?.name, "Unlinked"),
      }))
      .filter((task) => task.id.length > 0);
  }, [tasksData]);

  const filteredTaskRows = useMemo(() => {
    if (activeProjectIds.length > 0) {
      return taskRows.filter((task) => activeProjectIds.includes(task.projectId));
    }
    if (safeClientId) {
      return taskRows.filter((task) => projectById[task.projectId]?.clientId === safeClientId);
    }
    return taskRows;
  }, [taskRows, activeProjectIds, safeClientId, projectById]);

  useEffect(() => {
    setIncludedTaskIds((prev) => {
      const valid = prev.filter((id) => filteredTaskRows.some((task) => task.id === id));
      if (valid.length > 0) return valid;
      return filteredTaskRows.slice(0, 8).map((task) => task.id);
    });
  }, [filteredTaskRows]);

  const toggleTaskInclude = (taskId: string) => {
    setIncludedTaskIds((prev) => (prev.includes(taskId) ? prev.filter((id) => id !== taskId) : [...prev, taskId]));
  };

  const toggleProjectInclude = (projectId: string) => {
    setProjectRows((prev) =>
      prev.map((row) => (row.id === projectId ? { ...row, included: !row.included } : row)),
    );
  };

  const startProjectEdit = (projectId: string) => {
    const row = projectRows.find((item) => item.id === projectId);
    if (!row) return;
    setEditingProjectId(projectId);
    setEditProjectName(row.name);
    setEditProjectType(row.type);
    setEditProjectStatus(row.status);
  };

  const saveProjectEdit = () => {
    if (!editingProjectId) return;
    setProjectRows((prev) =>
      prev.map((row) =>
        row.id === editingProjectId
          ? {
              ...row,
              name: editProjectName.trim() || row.name,
              type: editProjectType.trim() || row.type,
              status: editProjectStatus.trim() || row.status,
            }
          : row,
      ),
    );
    setEditingProjectId(null);
    toast({
      title: "Project Updated",
      description: "Project row updated in report builder (UI-only).",
    });
  };

  const deleteProjectRow = (projectId: string) => {
    setProjectRows((prev) => prev.filter((row) => row.id !== projectId));
    toast({
      title: "Project Removed",
      description: "Project removed from report builder list (UI-only).",
      variant: "destructive",
    });
  };

  const autoSelectClientProjects = () => {
    if (!safeClientId) return;
    setProjectRows((prev) => prev.map((row) => ({ ...row, included: row.clientId === safeClientId })));
  };

  const persistCurrentReport = (forcedId?: string): SavedReport => {
    const reportId = forcedId || (selectedSavedReportId !== "NEW" ? selectedSavedReportId : newReportId());
    const snapshot: SavedReport = {
      id: reportId,
      title: reportTitle || `${REPORT_TYPE_LABELS[reportType]} - ${selectedClient?.companyName || "Client"}`,
      clientId: safeClientId || "",
      clientTrack,
      reportType,
      reportPeriod,
      objectives,
      wins,
      blockers,
      nextActions,
      metrics,
      aiPrompt,
      aiDraft,
      emailInput,
      callInput,
      whatsappInput,
      includedProjectIds: projectRows.filter((row) => row.included).map((row) => row.id),
      includedTaskIds,
    };

    setSavedReports((prev) => {
      const exists = prev.some((item) => item.id === reportId);
      if (exists) {
        return prev.map((item) => (item.id === reportId ? snapshot : item));
      }
      return [snapshot, ...prev];
    });

    setSelectedSavedReportId(reportId);
    return snapshot;
  };

  const loadSavedReport = (reportId: string) => {
    if (reportId === "NEW") {
      setSelectedSavedReportId("NEW");
      return;
    }
    const report = savedReports.find((item) => item.id === reportId);
    if (!report) return;

    setSelectedSavedReportId(report.id);
    setClientId(report.clientId);
    setClientTrack(report.clientTrack);
    setReportType(report.reportType);
    setReportPeriod(report.reportPeriod);
    setReportTitle(report.title);
    setObjectives(report.objectives);
    setWins(report.wins);
    setBlockers(report.blockers);
    setNextActions(report.nextActions);
    setMetrics(report.metrics);
    setAiPrompt(report.aiPrompt);
    setAiDraft(report.aiDraft);
    setEmailInput(report.emailInput);
    setCallInput(report.callInput);
    setWhatsappInput(report.whatsappInput);
    setIncludedTaskIds(report.includedTaskIds);
    setProjectRows((prev) =>
      prev.map((row) => ({
        ...row,
        included: report.includedProjectIds.includes(row.id),
      })),
    );
  };

  const deleteSavedReport = () => {
    if (selectedSavedReportId === "NEW") return;
    setSavedReports((prev) => prev.filter((item) => item.id !== selectedSavedReportId));
    setSelectedSavedReportId("NEW");
    toast({
      title: "Report Deleted",
      description: "Saved report removed.",
      variant: "destructive",
    });
  };

  const handleMetricChange = (key: string, value: string) => {
    setMetrics((prev) => ({ ...prev, [key]: value }));
  };

  const generatePublicLink = () => {
    const snapshot = persistCurrentReport();
    const link = `https://reports.iugale.app/public/${snapshot.id}`;
    setPublicLink(link);
    setShareBody(
      `Hi,\n\nPlease review the report: ${snapshot.title}\n\nPublic link: ${link}\n\nRegards,\nIugale Team`,
    );
    toast({
      title: "Public Link Created",
      description: "Formatted report link generated.",
    });
    return link;
  };

  const copyPublicLink = async () => {
    if (!publicLink) {
      toast({
        title: "Create Link First",
        description: "Generate a public link before copying.",
        variant: "destructive",
      });
      return;
    }
    try {
      await navigator.clipboard.writeText(publicLink);
      toast({
        title: "Link Copied",
        description: "Public report link copied to clipboard.",
      });
    } catch {
      toast({
        title: "Copy Failed",
        description: "Could not copy link. Please copy manually.",
        variant: "destructive",
      });
    }
  };

  const openShareSheet = () => {
    setIsShareOpen(true);
    setShareEmail(selectedClient?.primaryContactEmail || "");
    setShareSubject(reportTitle || `${REPORT_TYPE_LABELS[autoReportType]} - ${selectedClient?.companyName || "Client"}`);
    if (!shareBody) {
      setShareBody("Hi,\n\nPlease find the attached report summary.\n\nRegards,\nIugale Team");
    }
  };

  const sendReportEmail = () => {
    if (!shareEmail.trim()) {
      toast({
        title: "Email Required",
        description: "Enter recipient email address.",
        variant: "destructive",
      });
      return;
    }

    const link = publicLink || generatePublicLink();
    toast({
      title: "Report Email Prepared",
      description: `Prepared to send formatted report link to ${shareEmail}. Link: ${link}`,
    });
  };

  const generateReport = (overrideType?: ReportType) => {
    const effectiveType = overrideType || autoReportType;
    if (overrideType) {
      setReportType(overrideType);
    }

    const effectiveMetrics = getMetricFields(effectiveType);
    const metricLines = effectiveMetrics.map(
      (field) => `- ${field.label}: ${metrics[field.key]?.trim() || "Pending input"}`,
    );
    const selectedProjects = projectRows.filter((row) => row.included);
    const projectLines =
      selectedProjects.length > 0
        ? selectedProjects.map((project) => `- ${project.name} (${project.type}) | Status: ${project.status}`)
        : ["- No projects selected"];

    const selectedTasks = filteredTaskRows.filter((task) => includedTaskIds.includes(task.id));
    const taskLines =
      selectedTasks.length > 0
        ? selectedTasks.map(
            (task) => `- ${task.title} | Assignee: ${task.assigneeName} | Project: ${task.projectName} | Status: ${task.status}`,
          )
        : ["- No tasks selected"];

    const recommendations = buildRecommendations(effectiveType).map((item, index) => `${index + 1}. ${item}`);

    const promptLine = aiPrompt.trim()
      ? `Prompt Context: ${aiPrompt.trim()}`
      : "Prompt Context: Use a concise executive tone with actionable recommendations.";

    const draft = [
      `# ${reportTitle || `${REPORT_TYPE_LABELS[effectiveType]} - ${selectedClient?.companyName || "Client"}`}`,
      "",
      `Client: ${selectedClient?.companyName || "Unknown"}`,
      `Client Segment: ${TRACK_LABELS[clientTrack]}`,
      `Report Type: ${REPORT_TYPE_LABELS[effectiveType]}`,
      `Reporting Period: ${reportPeriod || "Not selected"}`,
      "",
      "## Project List (Included in Report)",
      ...projectLines,
      "",
      "## Team Task Contributions",
      ...taskLines,
      "",
      "## Executive Summary",
      `${objectives || "Business objectives and campaign context pending input."}`,
      "",
      "## KPI Highlights",
      ...metricLines,
      "",
      "## Client Inputs",
      `Email Inputs: ${emailInput || "No email feedback captured."}`,
      `Call Inputs: ${callInput || "No call feedback captured."}`,
      `WhatsApp / Online Message Inputs: ${whatsappInput || "No WhatsApp/online feedback captured."}`,
      "",
      "## Key Wins",
      `${wins || "No wins captured yet."}`,
      "",
      "## Risks / Blockers",
      `${blockers || "No blockers captured yet."}`,
      "",
      "## Next-Month Action Plan",
      `${nextActions || "No next actions entered yet."}`,
      "",
      "## Expert Recommendations",
      ...recommendations,
      "",
      "## AI Prompt Used",
      promptLine,
      "",
      "## AI Summary",
      `This ${REPORT_TYPE_LABELS[effectiveType]} summarizes delivery, performance, client feedback, and priority actions for the next cycle.`,
    ].join("\n");

    setAiDraft(draft);
    persistCurrentReport();
    toast({
      title: "AI Draft Ready",
      description: `${REPORT_TYPE_LABELS[effectiveType]} generated in the report editor.`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground mb-1">
            <Link to="/reports" className="underline underline-offset-4">Reports</Link> / {reportId || "new"}
          </p>
          <h1 className="text-3xl font-bold tracking-tight">Report Builder Details</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline">
            <Link to="/reports/client-performance">Client Performance Entry</Link>
          </Button>
        </div>
      </div>

      <Tabs defaultValue="report-builder" className="space-y-4">
        <TabsList>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="financial">Financial</TabsTrigger>
          <TabsTrigger value="projects">Projects</TabsTrigger>
          <TabsTrigger value="report-builder">Report Builder</TabsTrigger>
        </TabsList>

        <TabsContent value="performance" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Task Completion Rate</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">87%</div>
                <p className="text-xs text-muted-foreground">+2.5% from last month</p>
              </CardContent>
            </Card>
          </div>
          <Card className="col-span-4">
            <CardHeader>
              <CardTitle>Employee Efficiency</CardTitle>
            </CardHeader>
            <CardContent className="pl-2">
              <div className="h-[300px] flex items-center justify-center border-2 border-dashed rounded-md text-muted-foreground">
                <BarChart className="mr-2 h-4 w-4" /> Chart Placeholder
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="financial" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Revenue vs Expenses</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] flex items-center justify-center border-2 border-dashed rounded-md text-muted-foreground">
                <DollarSign className="mr-2 h-4 w-4" /> Financial Chart Placeholder
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="projects" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Project Health Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] flex items-center justify-center border-2 border-dashed rounded-md text-muted-foreground">
                <Users className="mr-2 h-4 w-4" /> Project Status Chart Placeholder
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="report-builder" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <FileText className="h-4 w-4" />
                Expert Report Builder
              </CardTitle>
              <CardDescription>
                Build report types (SEO, SMM, WordPress, Software, Design, Other), include task and client inputs, and generate AI summary.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <div className="space-y-2 md:col-span-2">
                  <Label>Choose Saved Report</Label>
                  <Select value={safeSelectedSavedReportId} onValueChange={loadSavedReport}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="NEW">New Report</SelectItem>
                      {savedReports.map((report) => (
                        <SelectItem key={report.id} value={report.id}>
                          {report.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Client</Label>
                  <Select value={safeClientId || undefined} onValueChange={setClientId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select client" />
                    </SelectTrigger>
                    <SelectContent>
                      {clientOptions.map((client) => (
                        <SelectItem key={client.id} value={client.id}>
                          {client.companyName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Client Segment</Label>
                  <Select value={clientTrack} onValueChange={(value) => setClientTrack(value as ClientTrack)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SEO_CLIENT">SEO Client</SelectItem>
                      <SelectItem value="SOCIAL_MEDIA_CLIENT">Social Media Client</SelectItem>
                      <SelectItem value="HYBRID_CLIENT">Hybrid Client</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <div className="space-y-2">
                  <Label>Detected Report Type (from active client projects)</Label>
                  <Input value={REPORT_TYPE_LABELS[autoReportType]} readOnly />
                </div>
                <div className="space-y-2">
                  <Label>Reporting Month</Label>
                  <Input
                    type="month"
                    value={normalizeMonthValue(reportPeriod)}
                    onChange={(event) => setReportPeriod(normalizeMonthValue(event.target.value))}
                  />
                </div>
                <div className="space-y-2 lg:col-span-2">
                  <Label>Report Title</Label>
                  <Input
                    value={reportTitle}
                    onChange={(event) => setReportTitle(event.target.value)}
                    placeholder="e.g. February 2026 SEO Performance Report"
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm text-muted-foreground">Active Service(s):</span>
                {activeClientServiceTypes.map((type) => (
                  <Badge key={type} variant="secondary">{REPORT_TYPE_LABELS[type]}</Badge>
                ))}
              </div>

              <div className="flex flex-wrap gap-2">
                <Button variant="outline" onClick={() => persistCurrentReport()}>
                  Save Report
                </Button>
                <Button variant="outline" onClick={deleteSavedReport} disabled={selectedSavedReportId === "NEW"}>
                  Delete Saved Report
                </Button>
                <Button variant="outline" onClick={openShareSheet}>
                  Share Report
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Projects List View</CardTitle>
              <CardDescription>
                Choose projects to include in report. You can edit/delete project rows here (UI-only).
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Included Projects: {projectRows.filter((row) => row.included).length}
                </p>
                <Button variant="outline" size="sm" onClick={autoSelectClientProjects}>
                  Auto-select Client Projects
                </Button>
              </div>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Include</TableHead>
                      <TableHead>Project</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Client</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {projectRows.map((row) => {
                      const isEditing = editingProjectId === row.id;
                      return (
                        <TableRow key={row.id}>
                          <TableCell>
                            <input
                              type="checkbox"
                              checked={row.included}
                              onChange={() => toggleProjectInclude(row.id)}
                            />
                          </TableCell>
                          <TableCell>
                            {isEditing ? (
                              <Input value={editProjectName} onChange={(event) => setEditProjectName(event.target.value)} />
                            ) : (
                              row.name
                            )}
                          </TableCell>
                          <TableCell>
                            {isEditing ? (
                              <Input value={editProjectType} onChange={(event) => setEditProjectType(event.target.value)} />
                            ) : (
                              row.type
                            )}
                          </TableCell>
                          <TableCell>
                            {isEditing ? (
                              <Input value={editProjectStatus} onChange={(event) => setEditProjectStatus(event.target.value)} />
                            ) : (
                              row.status
                            )}
                          </TableCell>
                          <TableCell>{row.clientName}</TableCell>
                          <TableCell className="text-right">
                            {isEditing ? (
                              <div className="flex justify-end gap-2">
                                <Button size="sm" variant="outline" onClick={saveProjectEdit}>Save</Button>
                                <Button size="sm" variant="ghost" onClick={() => setEditingProjectId(null)}>Cancel</Button>
                              </div>
                            ) : (
                              <div className="flex justify-end gap-2">
                                <Button size="sm" variant="outline" onClick={() => startProjectEdit(row.id)}>
                                  <Pencil className="h-4 w-4 mr-1" />
                                  Edit
                                </Button>
                                <Button size="sm" variant="destructive" onClick={() => deleteProjectRow(row.id)}>
                                  <Trash2 className="h-4 w-4 mr-1" />
                                  Delete
                                </Button>
                              </div>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Task Contributors (Assigned Work)</CardTitle>
              <CardDescription>
                Include tasks with assignees that should appear in the AI report summary.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Include</TableHead>
                      <TableHead>Task</TableHead>
                      <TableHead>Assignee</TableHead>
                      <TableHead>Project</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTaskRows.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center text-muted-foreground">
                          No tasks available for selected projects/client.
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredTaskRows.map((task) => (
                        <TableRow key={task.id}>
                          <TableCell>
                            <input
                              type="checkbox"
                              checked={includedTaskIds.includes(task.id)}
                              onChange={() => toggleTaskInclude(task.id)}
                            />
                          </TableCell>
                          <TableCell>{task.title}</TableCell>
                          <TableCell>{task.assigneeName}</TableCell>
                          <TableCell>{task.projectName}</TableCell>
                          <TableCell>{task.status}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Report Inputs</CardTitle>
              <CardDescription>
                Add campaign context + client feedback inputs from email, calls, and WhatsApp/online messages.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Business Objectives</Label>
                <Textarea
                  value={objectives}
                  onChange={(event) => setObjectives(event.target.value)}
                  placeholder="Goals, strategic objective, campaign focus, target outcomes..."
                />
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label>Email Inputs from Client</Label>
                  <Textarea
                    value={emailInput}
                    onChange={(event) => setEmailInput(event.target.value)}
                    placeholder="Important client points from email..."
                  />
                </div>
                <div className="space-y-2">
                  <Label>Call Inputs from Client</Label>
                  <Textarea
                    value={callInput}
                    onChange={(event) => setCallInput(event.target.value)}
                    placeholder="Call discussion summary..."
                  />
                </div>
                <div className="space-y-2">
                  <Label>WhatsApp / Online Message Inputs</Label>
                  <Textarea
                    value={whatsappInput}
                    onChange={(event) => setWhatsappInput(event.target.value)}
                    placeholder="Feedback from WhatsApp/other channels..."
                  />
                </div>
              </div>

              <div className="rounded-md border p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium">Type-Specific Metrics</h3>
                  <Badge variant="secondary">{REPORT_TYPE_LABELS[autoReportType]}</Badge>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  {metricFields.map((field) => (
                    <div key={field.key} className="space-y-2">
                      <Label>{field.label}</Label>
                      <Input
                        value={metrics[field.key] || ""}
                        onChange={(event) => handleMetricChange(field.key, event.target.value)}
                        placeholder={field.placeholder}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label>Key Wins</Label>
                  <Textarea value={wins} onChange={(event) => setWins(event.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Risks / Blockers</Label>
                  <Textarea value={blockers} onChange={(event) => setBlockers(event.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Next Actions</Label>
                  <Textarea value={nextActions} onChange={(event) => setNextActions(event.target.value)} />
                </div>
              </div>

              <div className="space-y-2">
                <Label>AI Prompt for Report Generation</Label>
                <Textarea
                  value={aiPrompt}
                  onChange={(event) => setAiPrompt(event.target.value)}
                  placeholder="Give custom instruction to AI, e.g. 'Focus on conversion outcomes and concise executive summary'."
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <Button className="gap-2" onClick={() => generateReport(autoReportType)}>
                  <Sparkles className="h-4 w-4" />
                  {generateButtonLabel}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">AI Report Document (Editor)</CardTitle>
              <CardDescription>
                This is the generated report draft. Edit before sharing. Formatted public link can be generated from Share.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Textarea
                className="min-h-[380px] font-mono text-sm"
                value={aiDraft}
                onChange={(event) => setAiDraft(event.target.value)}
                placeholder="Generated report draft will appear here."
              />
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" onClick={() => persistCurrentReport()}>Save Draft</Button>
                <Button variant="outline" onClick={openShareSheet}>Share</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Sheet open={isShareOpen} onOpenChange={(open) => !open && setIsShareOpen(false)}>
        <SheetContent className="w-[420px] sm:w-[560px]">
          <SheetHeader className="mb-6">
            <SheetTitle>Share Report</SheetTitle>
            <SheetDescription>Share via email and/or generate a public formatted viewable link.</SheetDescription>
          </SheetHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Recipient Email</Label>
              <Input value={shareEmail} onChange={(event) => setShareEmail(event.target.value)} placeholder="client@example.com" />
            </div>
            <div className="space-y-2">
              <Label>Email Subject</Label>
              <Input value={shareSubject} onChange={(event) => setShareSubject(event.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Email Body</Label>
              <Textarea value={shareBody} onChange={(event) => setShareBody(event.target.value)} className="min-h-[140px]" />
            </div>
            <div className="space-y-2">
              <Label>Public Viewable Link</Label>
              <div className="flex gap-2">
                <Input value={publicLink} readOnly placeholder="Generate Public Link" />
                <Button type="button" variant="outline" onClick={copyPublicLink}>
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" onClick={generatePublicLink}>
                <Link2 className="h-4 w-4 mr-2" />
                Create Public Link
              </Button>
              <Button type="button" onClick={sendReportEmail}>
                <Mail className="h-4 w-4 mr-2" />
                Share via Email
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

class ReportBuilderErrorBoundary extends Component<{ children: ReactNode; resetKey: string }, { hasError: boolean; errorMessage?: string }> {
  constructor(props: { children: ReactNode; resetKey: string }) {
    super(props);
    this.state = { hasError: false, errorMessage: undefined };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error("ReportBuilderDetailsPage render error:", error);
    const message = error instanceof Error ? error.message : String(error);
    this.setState({ errorMessage: message });
  }

  componentDidUpdate(prevProps: { resetKey: string }) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, errorMessage: undefined });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="space-y-4">
          <h1 className="text-2xl font-semibold">Report Builder</h1>
          <div className="rounded-md border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
            Unable to load this report page due to invalid data format. Go back to Reports and open another report.
            {this.state.errorMessage ? (
              <p className="mt-2 text-xs opacity-90">{this.state.errorMessage}</p>
            ) : null}
          </div>
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" onClick={() => this.setState({ hasError: false, errorMessage: undefined })}>
              Try Again
            </Button>
            <Button asChild variant="outline">
              <Link to="/reports">Back to Reports</Link>
            </Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function ReportBuilderDetailsPage() {
  const { reportId } = useParams();
  const resetKey = reportId || "new";

  return (
    <ReportBuilderErrorBoundary key={resetKey} resetKey={resetKey}>
      <ReportBuilderDetailsContent />
    </ReportBuilderErrorBoundary>
  );
}
