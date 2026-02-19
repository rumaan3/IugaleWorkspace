import { useEffect, useMemo, useState } from "react";
import { Calendar, dateFnsLocalizer, View, Views } from "react-big-calendar";
import { format, getDay, parse, startOfWeek } from "date-fns";
import { enUS } from "date-fns/locale";
import "react-big-calendar/lib/css/react-big-calendar.css";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ChevronLeft, ChevronRight, Copy, Link2, ListChecks, Mail, Plus, Share2, Sparkles } from "lucide-react";
import { TaskDetails } from "../tasks/TaskDetails";
import { CreateEventSheet } from "./CreateEventSheet";
import { CalendarContentDrawer } from "./CalendarContentDrawer";

const locales = {
    "en-US": enUS,
};

const localizer = dateFnsLocalizer({
    format,
    parse,
    startOfWeek,
    getDay,
    locales,
});

type ContentType = "REEL" | "PHOTO" | "CAROUSEL" | "SEO_BLOG" | "STORY" | "EVENT" | "TASK";

interface ProjectOption {
    id: string;
    name: string;
    category?: string | null;
    brandKit?: unknown;
    client?: {
        id?: string;
        companyName?: string;
    } | null;
}

interface ClientDirectoryItem {
    id: string;
    companyName: string;
    primaryContactName: string;
    primaryContactEmail: string;
}

interface EventApi {
    id: string;
    title: string;
    startTime: string;
    endTime: string;
    allDay?: boolean;
    description?: string;
}

interface TaskApi {
    id: string;
    title: string;
    dueDate?: string | null;
    description?: string;
    project?: { id?: string; name?: string } | null;
}

interface CalendarItem {
    id: string;
    title: string;
    start: Date;
    end: Date;
    allDay?: boolean;
    resource: {
        description?: string;
        projectId?: string;
        projectName?: string;
        clientName?: string;
        contentType: ContentType;
        color: string;
    };
    type: "event" | "task";
}

interface GenerationForm {
    projectId: string;
    reels: number;
    photos: number;
    carousels: number;
    seoPosts: number;
    stories: number;
    skipWeekends: boolean;
    includeHolidayPosts: boolean;
    holidayDates: string;
    holidayContentType: Exclude<ContentType, "EVENT" | "TASK">;
    prompt: string;
}

interface ShareClientOption {
    id: string;
    companyName: string;
    primaryContactName: string;
    primaryContactEmail: string;
    projectIds: string[];
    eventCount: number;
}

const PROJECT_COLOR_PALETTE = [
    "#2563eb",
    "#059669",
    "#d97706",
    "#7c3aed",
    "#dc2626",
    "#0891b2",
    "#9333ea",
    "#ea580c",
];

const CONTENT_META: Record<ContentType, { icon: string; label: string }> = {
    REEL: { icon: "🎬", label: "Reel" },
    PHOTO: { icon: "🖼️", label: "Image" },
    CAROUSEL: { icon: "🎠", label: "Carousel" },
    SEO_BLOG: { icon: "📝", label: "SEO Post" },
    STORY: { icon: "📱", label: "Story" },
    EVENT: { icon: "📅", label: "Event" },
    TASK: { icon: "✅", label: "Task" },
};

function createColorMap(projects: ProjectOption[]): Record<string, string> {
    const map: Record<string, string> = {};
    projects.forEach((project, index) => {
        map[project.id] = PROJECT_COLOR_PALETTE[index % PROJECT_COLOR_PALETTE.length];
    });
    return map;
}

function pickProjectForSeed(seed: string, projects: ProjectOption[]): ProjectOption | null {
    if (projects.length === 0) {
        return null;
    }
    const sum = seed.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    return projects[sum % projects.length];
}

function parsePositiveInt(value: number): number {
    if (Number.isNaN(value) || value < 0) {
        return 0;
    }
    return Math.floor(value);
}

function isGeneratedEventId(itemId: string): boolean {
    return itemId.startsWith("generated-") || itemId.startsWith("holiday-");
}

function CalendarEventCell({ event }: { event: CalendarItem }) {
  const content = CONTENT_META[event.resource.contentType] || CONTENT_META.EVENT;
  return (
    <span className="flex items-center gap-1 truncate">
            <span aria-hidden>{content.icon}</span>
            <span className="truncate">{event.title}</span>
        </span>
  );
}

function CustomCalendarToolbar(props: any) {
  const { label, onNavigate, onView, view, views } = props as {
    label: string;
    onNavigate: (action: "PREV" | "NEXT" | "TODAY" | "DATE") => void;
    onView: (nextView: View) => void;
    view: View;
    views: string[] | Record<string, unknown>;
  };
  const resolvedViews = Array.isArray(views) ? views : Object.keys(views || {});

  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <Button size="icon" variant="outline" className="h-8 w-8" onClick={() => onNavigate("PREV")}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <p className="min-w-[180px] text-center text-sm font-semibold">{label}</p>
        <Button size="icon" variant="outline" className="h-8 w-8" onClick={() => onNavigate("NEXT")}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex items-center gap-1">
        {resolvedViews.map((entry) => (
          <Button
            key={entry}
            size="sm"
            variant={view === entry ? "default" : "outline"}
            onClick={() => onView(entry as View)}
          >
            {entry.charAt(0).toUpperCase() + entry.slice(1)}
          </Button>
        ))}
      </div>
    </div>
  );
}

export default function CalendarPage() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { toast } = useToast();
    const [view, setView] = useState<View>(Views.MONTH);
    const [date, setDate] = useState(new Date());
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [selectedSlot, setSelectedSlot] = useState<{ start: Date; end: Date } | undefined>(undefined);
    const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
    const [selectedEvent, setSelectedEvent] = useState<CalendarItem | null>(null);
    const [isSlotChoiceOpen, setIsSlotChoiceOpen] = useState(false);
    const [pendingSlot, setPendingSlot] = useState<{ start: Date; end: Date } | null>(null);
    const [projectFilter, setProjectFilter] = useState("ALL");
    const [isAiOpen, setIsAiOpen] = useState(false);
    const [isShareOpen, setIsShareOpen] = useState(false);
    const [shareClientId, setShareClientId] = useState("");
    const [shareLink, setShareLink] = useState("");
    const [generatedItems, setGeneratedItems] = useState<CalendarItem[]>([]);

    const { data: projectsData = [] } = useQuery<ProjectOption[]>({
        queryKey: ["projects", "calendar-filter"],
        queryFn: async () => {
            const res = await api.get("/projects", { params: { page: 1, limit: 500 } });
            const payload = res.data as { data?: ProjectOption[] } | ProjectOption[];
            if (Array.isArray(payload)) return payload;
            return payload.data || [];
        },
    });

    const projectColorMap = useMemo(() => createColorMap(projectsData), [projectsData]);

    const { data: clientsData = [] } = useQuery<ClientDirectoryItem[]>({
        queryKey: ["clients", "calendar-share"],
        queryFn: async () => {
            const res = await api.get("/clients");
            return Array.isArray(res.data) ? (res.data as ClientDirectoryItem[]) : [];
        },
    });

    const [generationForm, setGenerationForm] = useState<GenerationForm>({
        projectId: "",
        reels: 0,
        photos: 0,
        carousels: 0,
        seoPosts: 0,
        stories: 0,
        skipWeekends: true,
        includeHolidayPosts: false,
        holidayDates: "",
        holidayContentType: "STORY",
        prompt: "",
    });

    useEffect(() => {
        if (projectsData.length > 0 && !generationForm.projectId) {
            setGenerationForm((prev) => ({ ...prev, projectId: projectsData[0].id }));
        }
    }, [projectsData, generationForm.projectId]);

    const { data: eventsData = [], isLoading: eventsLoading } = useQuery<EventApi[]>({
        queryKey: ["events"],
        queryFn: async () => {
            const res = await api.get("/events");
            return Array.isArray(res.data) ? (res.data as EventApi[]) : [];
        },
    });

    const { data: tasksData = [], isLoading: tasksLoading } = useQuery<TaskApi[]>({
        queryKey: ["tasks"],
        queryFn: async () => {
            const res = await api.get("/tasks");
            return Array.isArray(res.data) ? (res.data as TaskApi[]) : [];
        },
    });

    const selectedProject = projectsData.find((project) => project.id === generationForm.projectId) || null;

    const deleteEventMutation = useMutation({
        mutationFn: async ({ itemId }: { itemId: string; reason: string }) => {
            await api.delete(`/events/${itemId}`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["events"] });
        },
    });

    const addEventToTaskMutation = useMutation({
        mutationFn: async (item: {
            title: string;
            start: Date;
            resource?: {
                description?: string;
                projectId?: string;
                projectName?: string;
                clientName?: string;
                contentType?: ContentType;
            };
        }) => {
            if (!item.resource?.projectId) {
                throw new Error("Project is required to create a task");
            }

            await api.post("/tasks", {
                title: item.title,
                description:
                    item.resource.description ||
                    `Created from Marketing Calendar event for ${item.resource.projectName || "project"}.`,
                projectId: item.resource.projectId,
                status: "TODO",
                priority: "MEDIUM",
                dueDate: item.start.toISOString(),
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["tasks"] });
        },
    });

    const sendGeneratedToTasksMutation = useMutation({
        mutationFn: async (items: CalendarItem[]) => {
            const sendable = items.filter((item) => !!item.resource.projectId);
            await Promise.all(
                sendable.map((item) =>
                    api.post("/tasks", {
                        title: item.title,
                        description:
                            item.resource.description ||
                            `Generated from Marketing Calendar (${CONTENT_META[item.resource.contentType].label}).`,
                        projectId: item.resource.projectId,
                        status: "TODO",
                        priority: "MEDIUM",
                        dueDate: item.start.toISOString(),
                    }),
                ),
            );
            return sendable.length;
        },
        onSuccess: (count) => {
            queryClient.invalidateQueries({ queryKey: ["tasks"] });
            setGeneratedItems([]);
            toast({
                title: "Sent to Tasks",
                description: `${count} generated item${count === 1 ? "" : "s"} moved to Tasks.`,
            });
            navigate("/tasks");
        },
        onError: () => {
            toast({
                title: "Send Failed",
                description: "Unable to send generated items to Tasks.",
                variant: "destructive",
            });
        },
    });

    const baseEvents = useMemo<CalendarItem[]>(() => {
        const mappedEvents: CalendarItem[] = eventsData.map((event) => {
            const linkedProject = pickProjectForSeed(event.id, projectsData);
            const projectId = linkedProject?.id;
            const projectName = linkedProject?.name || "General Marketing";
            const color = projectId ? projectColorMap[projectId] || "#334155" : "#334155";

            return {
                id: event.id,
                title: event.title,
                start: new Date(event.startTime),
                end: new Date(event.endTime),
                allDay: event.allDay,
                resource: {
                    description: event.description,
                    projectId,
                    projectName,
                    clientName: linkedProject?.client?.companyName || "Internal",
                    contentType: "EVENT",
                    color,
                },
                type: "event",
            };
        });

        const mappedTasks: CalendarItem[] = tasksData
            .filter((task): task is TaskApi & { dueDate: string } => !!task.dueDate)
            .map((task) => {
                const projectId = task.project?.id || pickProjectForSeed(task.id, projectsData)?.id;
                const linkedProject = projectsData.find((project) => project.id === projectId) || null;
                const projectName = task.project?.name || linkedProject?.name || "Task Queue";
                const color = projectId ? projectColorMap[projectId] || "#ea580c" : "#ea580c";

                return {
                    id: task.id,
                    title: `Task: ${task.title}`,
                    start: new Date(task.dueDate),
                    end: new Date(task.dueDate),
                    allDay: true,
                    resource: {
                        description: task.description,
                        projectId,
                        projectName,
                        clientName: linkedProject?.client?.companyName || "Internal",
                        contentType: "TASK",
                        color,
                    },
                    type: "task",
                };
            });

        return [...mappedEvents, ...mappedTasks];
    }, [eventsData, tasksData, projectsData, projectColorMap]);

    const allEvents = useMemo(() => [...baseEvents, ...generatedItems], [baseEvents, generatedItems]);

    const shareClientOptions = useMemo<ShareClientOption[]>(() => {
        const clientsById = new Map(clientsData.map((client) => [client.id, client]));
        const clientsByName = new Map(
            clientsData.map((client) => [client.companyName.trim().toLowerCase(), client]),
        );
        const mappedClients = new Map<string, ShareClientOption>();

        projectsData.forEach((project) => {
            const projectClient = project.client;
            if (!projectClient?.id && !projectClient?.companyName) {
                return;
            }

            const fallbackName = projectClient.companyName || "Client";
            const matchedClientById = projectClient.id ? clientsById.get(projectClient.id) : undefined;
            const matchedClientByName = projectClient.companyName
                ? clientsByName.get(projectClient.companyName.trim().toLowerCase())
                : undefined;
            const matchedClient = matchedClientById || matchedClientByName;

            const clientId = matchedClient?.id || projectClient.id || `client-name:${fallbackName.toLowerCase()}`;
            const companyName = matchedClient?.companyName || fallbackName;
            const existing = mappedClients.get(clientId);
            if (existing) {
                existing.projectIds = Array.from(new Set([...existing.projectIds, project.id]));
                return;
            }

            mappedClients.set(clientId, {
                id: clientId,
                companyName,
                primaryContactName: matchedClient?.primaryContactName || `${companyName} Team`,
                primaryContactEmail: matchedClient?.primaryContactEmail || "",
                projectIds: [project.id],
                eventCount: 0,
            });
        });

        const withEventCounts = Array.from(mappedClients.values()).map((clientOption) => {
            const eventCount = allEvents.filter((item) => {
                if (item.type !== "event") return false;
                const byProject = !!item.resource.projectId && clientOption.projectIds.includes(item.resource.projectId);
                const byClientName = item.resource.clientName === clientOption.companyName;
                return byProject || byClientName;
            }).length;

            return { ...clientOption, eventCount };
        });

        return withEventCounts
            .filter((item) => item.eventCount > 0)
            .sort((a, b) => a.companyName.localeCompare(b.companyName));
    }, [projectsData, clientsData, allEvents]);

    const selectedShareClient =
        shareClientOptions.find((item) => item.id === shareClientId) || shareClientOptions[0] || null;

    const shareEmailSubject = useMemo(() => {
        if (!selectedShareClient) return "";
        return `Marketing Calendar Ready - ${selectedShareClient.companyName}`;
    }, [selectedShareClient]);

    const shareEmailBody = useMemo(() => {
        if (!selectedShareClient) return "";
        const linkValue = shareLink || "[Public link will appear here]";
        return [
            `Hi ${selectedShareClient.primaryContactName},`,
            "",
            "Your marketing calendar is ready for review.",
            "",
            `Public calendar link: ${linkValue}`,
            "",
            "Please review and reply with approvals or changes.",
            "",
            "Thanks,",
            "Iugale Team",
        ].join("\n");
    }, [selectedShareClient, shareLink]);

    const events = useMemo(() => {
        if (projectFilter === "ALL") {
            return allEvents;
        }
        return allEvents.filter((item) => item.resource.projectId === projectFilter);
    }, [allEvents, projectFilter]);

    const sendableGeneratedCount = useMemo(
        () => generatedItems.filter((item) => !!item.resource.projectId).length,
        [generatedItems],
    );

    const isLoading = eventsLoading || tasksLoading;
    const isCalendarInteractionLocked =
        isCreateOpen || !!selectedEvent || !!selectedTaskId || isAiOpen || isSlotChoiceOpen || isShareOpen;

    const generateClientShareLink = (client: ShareClientOption) => {
        const payload = {
            clientId: client.id,
            companyName: client.companyName,
            projectIds: client.projectIds,
            month: format(date, "yyyy-MM"),
            view,
            createdAt: new Date().toISOString(),
        };
        const token = encodeURIComponent(JSON.stringify(payload));
        const publicUrl = `${window.location.origin}/client-portal-preview?calendarShare=${token}`;
        localStorage.setItem(
            `iugale-calendar-share-${client.id}`,
            JSON.stringify({
                ...payload,
                link: publicUrl,
            }),
        );
        setShareLink(publicUrl);
        return publicUrl;
    };

    const openShareTray = () => {
        if (shareClientOptions.length === 0) {
            toast({
                title: "No Client Calendar Ready",
                description: "Add or generate events for a client first, then share.",
                variant: "destructive",
            });
            return;
        }

        if (projectFilter !== "ALL") {
            const selectedProjectFilter = projectsData.find((project) => project.id === projectFilter);
            const filteredClientName = selectedProjectFilter?.client?.companyName;
            const filteredClientId = selectedProjectFilter?.client?.id;
            const matchedById = filteredClientId
                ? shareClientOptions.find((item) => item.id === filteredClientId)
                : null;
            const matchedByName = filteredClientName
                ? shareClientOptions.find((item) => item.companyName === filteredClientName)
                : null;
            setShareClientId((matchedById || matchedByName || shareClientOptions[0]).id);
        } else {
            setShareClientId(shareClientOptions[0].id);
        }

        setShareLink("");
        setIsShareOpen(true);
    };

    const handleGeneratePublicLink = () => {
        if (!selectedShareClient) return;
        const publicUrl = generateClientShareLink(selectedShareClient);
        toast({
            title: "Public Link Generated",
            description: `Calendar link ready for ${selectedShareClient.companyName}.`,
        });
        return publicUrl;
    };

    const handleCopyPublicLink = async () => {
        if (!shareLink) {
            toast({
                title: "Generate Link First",
                description: "Create a public link before copying.",
                variant: "destructive",
            });
            return;
        }

        try {
            await navigator.clipboard.writeText(shareLink);
            toast({
                title: "Link Copied",
                description: "Public calendar link copied to clipboard.",
            });
        } catch {
            toast({
                title: "Copy Failed",
                description: "Unable to copy link automatically.",
                variant: "destructive",
            });
        }
    };

    const handleSendClientEmail = () => {
        if (!selectedShareClient) return;
        if (!selectedShareClient.primaryContactEmail) {
            toast({
                title: "Missing Client Email",
                description: `No contact email found for ${selectedShareClient.companyName}.`,
                variant: "destructive",
            });
            return;
        }

        const linkValue = shareLink || generateClientShareLink(selectedShareClient);
        const subject = encodeURIComponent(`Marketing Calendar Ready - ${selectedShareClient.companyName}`);
        const body = encodeURIComponent(
            [
                `Hi ${selectedShareClient.primaryContactName},`,
                "",
                "Your marketing calendar is ready for review.",
                "",
                `Public calendar link: ${linkValue}`,
                "",
                "Please review and reply with approvals or changes.",
                "",
                "Thanks,",
                "Iugale Team",
            ].join("\n"),
        );

        window.location.href = `mailto:${selectedShareClient.primaryContactEmail}?subject=${subject}&body=${body}`;
        toast({
            title: "Email Draft Opened",
            description: `Prefilled email opened for ${selectedShareClient.primaryContactEmail}.`,
        });
    };

    const handleSelectSlot = ({ start, end }: { start: Date; end: Date }) => {
        if (isCalendarInteractionLocked) {
            return;
        }

        const defaultStart = new Date(start);
        const defaultEnd = new Date(end);

        if (defaultStart.getHours() === 0 && defaultStart.getMinutes() === 0) {
            defaultStart.setHours(9, 0, 0, 0);
            defaultEnd.setHours(10, 0, 0, 0);
        }

        setPendingSlot({ start: defaultStart, end: defaultEnd });
        setIsSlotChoiceOpen(true);
    };

    const openNewEventFromPending = () => {
        if (!pendingSlot) return;
        setSelectedSlot(pendingSlot);
        setIsSlotChoiceOpen(false);
        setIsCreateOpen(true);
    };

    const openPlannerFromPending = () => {
        if (!pendingSlot) return;

        const linkedProject =
            (projectFilter !== "ALL" && projectsData.find((project) => project.id === projectFilter)) ||
            projectsData.find((project) => project.id === generationForm.projectId) ||
            projectsData[0] ||
            null;

        const projectId = linkedProject?.id;
        const projectName = linkedProject?.name || "Unlinked Project";
        const clientName = linkedProject?.client?.companyName || "Not linked";
        const color = projectId ? projectColorMap[projectId] || "#2563eb" : "#2563eb";

        setSelectedEvent({
            id: `planner-${Date.now()}`,
            title: "Social Media Planner",
            start: pendingSlot.start,
            end: pendingSlot.end,
            allDay: false,
            resource: {
                description: "",
                projectId,
                projectName,
                clientName,
                contentType: "PHOTO",
                color,
            },
            type: "event",
        });
        setIsSlotChoiceOpen(false);
    };

    const updateGenerationField = <K extends keyof GenerationForm>(field: K, value: GenerationForm[K]) => {
        setGenerationForm((prev) => ({ ...prev, [field]: value }));
    };

    const generateWithAiPreview = () => {
        if (!generationForm.projectId) {
            return;
        }

        const project = projectsData.find((item) => item.id === generationForm.projectId);
        if (!project) {
            return;
        }

        const counts: Array<{ type: Exclude<ContentType, "EVENT" | "TASK">; count: number }> = [
            { type: "REEL", count: parsePositiveInt(generationForm.reels) },
            { type: "PHOTO", count: parsePositiveInt(generationForm.photos) },
            { type: "CAROUSEL", count: parsePositiveInt(generationForm.carousels) },
            { type: "SEO_BLOG", count: parsePositiveInt(generationForm.seoPosts) },
            { type: "STORY", count: parsePositiveInt(generationForm.stories) },
        ];

        const contentSequence: Exclude<ContentType, "EVENT" | "TASK">[] = [];
        counts.forEach((item) => {
            for (let index = 0; index < item.count; index += 1) {
                contentSequence.push(item.type);
            }
        });

        const generated: CalendarItem[] = [];
        let cursor = new Date();
        cursor.setDate(cursor.getDate() + 1);
        cursor.setHours(10, 0, 0, 0);

        contentSequence.forEach((contentType, index) => {
            while (generationForm.skipWeekends && (cursor.getDay() === 0 || cursor.getDay() === 6)) {
                cursor.setDate(cursor.getDate() + 1);
            }

            const startTime = new Date(cursor);
            const endTime = new Date(cursor);
            endTime.setHours(startTime.getHours() + 1);

            generated.push({
                id: `generated-${Date.now()}-${index}`,
                title: `${CONTENT_META[contentType].label} • ${project.name}`,
                start: startTime,
                end: endTime,
                allDay: false,
                resource: {
                    description: generationForm.prompt || "AI content draft generated from project brand identity and rules.",
                    projectId: project.id,
                    projectName: project.name,
                    clientName: project.client?.companyName || "Internal",
                    contentType,
                    color: projectColorMap[project.id] || "#2563eb",
                },
                type: "event",
            });

            cursor.setDate(cursor.getDate() + 1);
        });

        if (generationForm.includeHolidayPosts && generationForm.holidayDates.trim()) {
            const holidayDates = generationForm.holidayDates
                .split(",")
                .map((value) => value.trim())
                .filter(Boolean)
                .map((value) => new Date(value))
                .filter((dateValue) => !Number.isNaN(dateValue.getTime()));

            holidayDates.forEach((holidayDate, index) => {
                const startTime = new Date(holidayDate);
                startTime.setHours(12, 0, 0, 0);
                const endTime = new Date(startTime);
                endTime.setHours(startTime.getHours() + 1);

                generated.push({
                    id: `holiday-${Date.now()}-${index}`,
                    title: `Holiday ${CONTENT_META[generationForm.holidayContentType].label} • ${project.name}`,
                    start: startTime,
                    end: endTime,
                    allDay: false,
                    resource: {
                        description: "Holiday-specific content generated based on conditions.",
                        projectId: project.id,
                        projectName: project.name,
                        clientName: project.client?.companyName || "Internal",
                        contentType: generationForm.holidayContentType,
                        color: projectColorMap[project.id] || "#2563eb",
                    },
                    type: "event",
                });
            });
        }

        setGeneratedItems(generated);
        setProjectFilter("ALL");
        setIsAiOpen(false);
    };

    const handleDeleteEventFromDrawer = (itemId: string, reason: string) => {
        if (isGeneratedEventId(itemId)) {
            setGeneratedItems((prev) => prev.filter((item) => item.id !== itemId));
            setSelectedEvent(null);
            toast({
                title: "Event Deleted",
                description: reason.trim() ? `Reason noted: ${reason}` : "Generated event deleted.",
            });
            return;
        }

        deleteEventMutation.mutate(
            { itemId, reason },
            {
                onSuccess: () => {
                    setSelectedEvent(null);
                    toast({
                        title: "Event Deleted",
                        description: reason.trim() ? `Reason noted: ${reason}` : "Calendar event deleted.",
                    });
                },
                onError: () => {
                    toast({
                        title: "Delete Failed",
                        description: "Unable to delete this event.",
                        variant: "destructive",
                    });
                },
            },
        );
    };

    const handleAddEventToTaskList = (item: {
        id: string;
        title: string;
        start: Date;
        resource?: {
            description?: string;
            projectId?: string;
            projectName?: string;
            clientName?: string;
        };
    }) => {
        addEventToTaskMutation.mutate(item, {
            onSuccess: () => {
                toast({
                    title: "Added to Tasks",
                    description: `"${item.title}" was added to the task list.`,
                });
                navigate("/tasks");
            },
            onError: () => {
                toast({
                    title: "Add to Tasks Failed",
                    description: "This event needs a linked project before adding to task list.",
                    variant: "destructive",
                });
            },
        });
    };

    if (isLoading) return <div className="p-8 text-center text-muted-foreground">Loading marketing calendar...</div>;

    return (
        <div className="h-[calc(100vh-8rem)] flex flex-col relative">
            <div className="flex items-center justify-between mb-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Marketing Calendar</h1>
                    <p className="text-muted-foreground mt-1">
                        Project-filtered marketing planning with AI generation tray, icons, and project color coding.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-[220px]">
                        <Select value={projectFilter} onValueChange={setProjectFilter}>
                            <SelectTrigger>
                                <SelectValue placeholder="Filter by project" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="ALL">All Projects</SelectItem>
                                {projectsData.map((project) => (
                                    <SelectItem key={project.id} value={project.id}>
                                        {project.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <Button variant="outline" className="gap-2" onClick={() => setIsAiOpen(true)}>
                        <Sparkles className="h-4 w-4" />
                        Generate with AI
                    </Button>

                    <Button variant="outline" className="gap-2" onClick={openShareTray} disabled={shareClientOptions.length === 0}>
                        <Share2 className="h-4 w-4" />
                        Share
                    </Button>

                    <Button
                        variant="outline"
                        className="gap-2"
                        disabled={sendableGeneratedCount === 0 || sendGeneratedToTasksMutation.isPending}
                        onClick={() => sendGeneratedToTasksMutation.mutate(generatedItems)}
                    >
                        <ListChecks className="h-4 w-4" />
                        {sendGeneratedToTasksMutation.isPending ? "Sending..." : `Send to Tasks (${sendableGeneratedCount})`}
                    </Button>

                    <Button
                        onClick={() => {
                            const now = new Date();
                            const end = new Date(now);
                            end.setHours(now.getHours() + 1);
                            setPendingSlot({ start: now, end });
                            setIsSlotChoiceOpen(true);
                        }}
                        className="gap-2"
                    >
                        <Plus className="h-4 w-4" />
                        Add Event
                    </Button>

                </div>
            </div>

            <div className="flex-1 bg-background rounded-lg border shadow-sm p-4 overflow-hidden calendar-container">
                <style>{`
                    .rbc-calendar { font-family: inherit; }
                    .rbc-toolbar button { border-radius: 0.375rem; }
                    .rbc-toolbar button.rbc-active { background-color: hsl(var(--primary)); color: hsl(var(--primary-foreground)); }
                    .rbc-event { border-radius: 6px; }
                `}</style>
                <Calendar
                    localizer={localizer}
                    events={events}
                    startAccessor="start"
                    endAccessor="end"
                    style={{ height: "100%" }}
                    view={view}
                    onView={(newView) => setView(newView)}
                    date={date}
                    onNavigate={(newDate) => setDate(newDate)}
                    selectable={!isCalendarInteractionLocked}
                    onSelectSlot={handleSelectSlot}
                    onSelectEvent={(event: CalendarItem) => {
                        if (isCalendarInteractionLocked) {
                            return;
                        }
                        if (event.type === "task") {
                            setSelectedTaskId(event.id);
                        } else {
                            setSelectedEvent(event);
                        }
                    }}
                    eventPropGetter={(event: CalendarItem) => ({
                        style: {
                            backgroundColor: event.resource.color,
                            borderColor: event.resource.color,
                        },
                    })}
                    components={{ event: CalendarEventCell, toolbar: CustomCalendarToolbar }}
                    popup
                    className="text-sm"
                    views={["month", "week", "day", "agenda"]}
                />
            </div>

            <CalendarContentDrawer
                isOpen={!!selectedEvent}
                onClose={() => setSelectedEvent(null)}
                onDeleteEvent={handleDeleteEventFromDrawer}
                onAddToTaskList={handleAddEventToTaskList}
                item={selectedEvent}
            />

            <CreateEventSheet
                isOpen={isCreateOpen}
                onClose={() => setIsCreateOpen(false)}
                initialData={selectedSlot}
            />

            <TaskDetails taskId={selectedTaskId} isOpen={!!selectedTaskId} onClose={() => setSelectedTaskId(null)} />

            <Sheet
                open={isSlotChoiceOpen}
                onOpenChange={(open) => {
                    if (!open) {
                        setIsSlotChoiceOpen(false);
                        setPendingSlot(null);
                    }
                }}
            >
                <SheetContent
                    onInteractOutside={(event) => {
                        event.preventDefault();
                        setIsSlotChoiceOpen(false);
                        setPendingSlot(null);
                    }}
                >
                    <SheetHeader className="mb-6">
                        <SheetTitle>Add on Selected Date</SheetTitle>
                        <SheetDescription>
                            Choose whether to create a regular event or open Social Media Planner.
                        </SheetDescription>
                    </SheetHeader>
                    <div className="space-y-3">
                        <Button className="w-full" onClick={openNewEventFromPending}>
                            Event
                        </Button>
                        <Button variant="outline" className="w-full" onClick={openPlannerFromPending}>
                            Social Media Planner
                        </Button>
                    </div>
                </SheetContent>
            </Sheet>

            <Sheet open={isAiOpen} onOpenChange={(open) => !open && setIsAiOpen(false)}>
                <SheetContent
                    className="w-[420px] sm:w-[620px] overflow-y-auto"
                    onInteractOutside={(event) => {
                        event.preventDefault();
                        setIsAiOpen(false);
                    }}
                >
                    <SheetHeader className="mb-6">
                        <SheetTitle>AI Content Generation</SheetTitle>
                        <SheetDescription>
                            Generate reels, photos, carousel posts, SEO posts, and stories for a specific project.
                        </SheetDescription>
                    </SheetHeader>

                    <div className="space-y-5">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Project</Label>
                                <Select
                                    value={generationForm.projectId}
                                    onValueChange={(value) => updateGenerationField("projectId", value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select project" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {projectsData.map((project) => (
                                            <SelectItem key={project.id} value={project.id}>
                                                {project.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label>Client</Label>
                                <Input value={selectedProject?.client?.companyName || "Not linked"} readOnly />
                            </div>
                        </div>

                        <div className="rounded-md border p-4 grid grid-cols-2 gap-3">
                            <div className="space-y-2">
                                <Label>Number of Reels</Label>
                                <Input
                                    type="number"
                                    min={0}
                                    value={generationForm.reels}
                                    onChange={(event) => updateGenerationField("reels", parsePositiveInt(Number(event.target.value)))}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Number of Photos</Label>
                                <Input
                                    type="number"
                                    min={0}
                                    value={generationForm.photos}
                                    onChange={(event) => updateGenerationField("photos", parsePositiveInt(Number(event.target.value)))}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Number of Carousels</Label>
                                <Input
                                    type="number"
                                    min={0}
                                    value={generationForm.carousels}
                                    onChange={(event) => updateGenerationField("carousels", parsePositiveInt(Number(event.target.value)))}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Number of SEO Posts</Label>
                                <Input
                                    type="number"
                                    min={0}
                                    value={generationForm.seoPosts}
                                    onChange={(event) => updateGenerationField("seoPosts", parsePositiveInt(Number(event.target.value)))}
                                />
                            </div>
                            <div className="space-y-2 col-span-2">
                                <Label>Number of Stories</Label>
                                <Input
                                    type="number"
                                    min={0}
                                    value={generationForm.stories}
                                    onChange={(event) => updateGenerationField("stories", parsePositiveInt(Number(event.target.value)))}
                                />
                            </div>
                        </div>

                        <div className="rounded-md border p-4 space-y-4">
                            <h3 className="text-sm font-semibold">Generation Conditions</h3>
                            <div className="flex items-center justify-between">
                                <Label htmlFor="skip-weekends">Skip weekends (no posts)</Label>
                                <Switch
                                    id="skip-weekends"
                                    checked={generationForm.skipWeekends}
                                    onChange={(event) => updateGenerationField("skipWeekends", event.target.checked)}
                                />
                            </div>
                            <div className="flex items-center justify-between">
                                <Label htmlFor="holiday-posts">Generate holiday-specific posts</Label>
                                <Switch
                                    id="holiday-posts"
                                    checked={generationForm.includeHolidayPosts}
                                    onChange={(event) => updateGenerationField("includeHolidayPosts", event.target.checked)}
                                />
                            </div>
                            {generationForm.includeHolidayPosts && (
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-2 col-span-2">
                                        <Label>Holiday Dates</Label>
                                        <Input
                                            placeholder="Comma-separated dates, e.g. 2026-12-25, 2026-12-31"
                                            value={generationForm.holidayDates}
                                            onChange={(event) => updateGenerationField("holidayDates", event.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2 col-span-2">
                                        <Label>Holiday Post Type</Label>
                                        <Select
                                            value={generationForm.holidayContentType}
                                            onValueChange={(value) => updateGenerationField("holidayContentType", value as GenerationForm["holidayContentType"])}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select holiday post type" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="REEL">Reel</SelectItem>
                                                <SelectItem value="PHOTO">Image Post</SelectItem>
                                                <SelectItem value="CAROUSEL">Carousel</SelectItem>
                                                <SelectItem value="SEO_BLOG">SEO Post</SelectItem>
                                                <SelectItem value="STORY">Story</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label>Prompt Area</Label>
                            <Textarea
                                className="min-h-[140px]"
                                value={generationForm.prompt}
                                onChange={(event) => updateGenerationField("prompt", event.target.value)}
                                placeholder="Add your campaign prompt, tone, CTA, audience, and any generation rules..."
                            />
                        </div>

                        <div className="rounded-md border p-3 text-sm text-muted-foreground">
                            Generation preview uses project context (type, client mapping, and brand identity metadata) with content mix and conditions.
                        </div>

                        <Button className="w-full" onClick={generateWithAiPreview}>
                            Generate Plan (UI Preview)
                        </Button>
                    </div>
                </SheetContent>
            </Sheet>

            <Sheet
                open={isShareOpen}
                onOpenChange={(open) => {
                    if (!open) {
                        setIsShareOpen(false);
                    }
                }}
            >
                <SheetContent className="w-[420px] sm:w-[600px] overflow-y-auto">
                    <SheetHeader className="mb-6">
                        <SheetTitle>Share Calendar with Client</SheetTitle>
                        <SheetDescription>
                            Generate a public calendar link and send a prefilled email to the client.
                        </SheetDescription>
                    </SheetHeader>

                    <div className="space-y-5">
                        <div className="space-y-2">
                            <Label>Client</Label>
                            <Select
                                value={selectedShareClient?.id || ""}
                                onValueChange={(value) => {
                                    setShareClientId(value);
                                    setShareLink("");
                                }}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select client to share calendar" />
                                </SelectTrigger>
                                <SelectContent>
                                    {shareClientOptions.map((client) => (
                                        <SelectItem key={client.id} value={client.id}>
                                            {client.companyName} ({client.eventCount} event{client.eventCount === 1 ? "" : "s"})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-2">
                                <Label>Client Email</Label>
                                <Input value={selectedShareClient?.primaryContactEmail || "No email available"} readOnly />
                            </div>
                            <div className="space-y-2">
                                <Label>Calendar Events Ready</Label>
                                <Input value={`${selectedShareClient?.eventCount || 0}`} readOnly />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Public Calendar Link</Label>
                            <div className="flex gap-2">
                                <Input value={shareLink} readOnly placeholder="Click Generate Public Link" />
                                <Button type="button" variant="outline" onClick={handleCopyPublicLink} disabled={!shareLink}>
                                    <Copy className="h-4 w-4" />
                                </Button>
                            </div>
                            <p className="text-xs text-muted-foreground">
                                This public URL opens the client-facing calendar preview.
                            </p>
                        </div>

                        <div className="space-y-2">
                            <Label>Email Subject</Label>
                            <Input value={shareEmailSubject} readOnly />
                        </div>

                        <div className="space-y-2">
                            <Label>Email Body</Label>
                            <Textarea className="min-h-[150px]" value={shareEmailBody} readOnly />
                        </div>

                        <div className="flex gap-2">
                            <Button type="button" variant="outline" onClick={handleGeneratePublicLink} disabled={!selectedShareClient}>
                                <Link2 className="h-4 w-4 mr-2" />
                                Generate Public Link
                            </Button>
                            <Button
                                type="button"
                                className="ml-auto"
                                onClick={handleSendClientEmail}
                                disabled={!selectedShareClient || !selectedShareClient.primaryContactEmail}
                            >
                                <Mail className="h-4 w-4 mr-2" />
                                Send Email
                            </Button>
                        </div>
                    </div>
                </SheetContent>
            </Sheet>
        </div>
    );
}
