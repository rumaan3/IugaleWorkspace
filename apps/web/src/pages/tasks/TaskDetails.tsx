import { useEffect, useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { format } from "date-fns";
import { appendTaskHistory, ensureTaskCreatedHistory, getTaskHistory, TaskHistoryEntry } from "@/lib/task-history";

interface TaskDetailsProps {
  taskId: string | null;
  isOpen: boolean;
  onClose: () => void;
}

interface TaskRecord {
  id: string;
  title: string;
  description: string | null;
  status: "TODO" | "IN_PROGRESS" | "REVIEW" | "DONE";
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  assigneeId: string | null;
  dueDate: string | null;
  createdAt?: string;
  project?: {
    id: string;
    name: string;
    client?: {
      id: string;
      companyName: string;
    } | null;
  } | null;
}

interface TenantUser {
  id: string;
  user: {
    id: string;
    name: string | null;
    email: string;
  };
}

interface FlatUser {
  id: string;
  name: string | null;
  email: string;
}

interface UsersResponse {
  data: Array<TenantUser | FlatUser>;
}

interface UpdateTaskFormValues {
  title: string;
  description: string;
  status: "TODO" | "IN_PROGRESS" | "REVIEW" | "DONE";
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  assigneeId: string;
  dueDate: string;
}

type UpdateTaskPayload = Omit<UpdateTaskFormValues, "assigneeId" | "dueDate"> & {
  assigneeId?: string | null;
  dueDate?: string;
};

function formatStatus(status: TaskRecord["status"]): string {
  return status.replace("_", " ");
}

function formatPriority(priority: TaskRecord["priority"]): string {
  return priority.charAt(0) + priority.slice(1).toLowerCase();
}

function toDateKey(value?: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : format(date, "yyyy-MM-dd'T'HH:mm");
}

function formatHistoryTimestamp(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return format(date, "MMM d, yyyy • hh:mm a");
}

export function TaskDetails({ taskId, isOpen, onClose }: TaskDetailsProps) {
  const queryClient = useQueryClient();
  const [historyEntries, setHistoryEntries] = useState<TaskHistoryEntry[]>([]);

    // Fetch Task
  const { data: task, isLoading } = useQuery<TaskRecord | null>({
        queryKey: ['task', taskId],
        queryFn: async () => {
            if (!taskId) return null;
            const res = await api.get(`/tasks/${taskId}`);
            return res.data as TaskRecord;
        },
        enabled: !!taskId && isOpen
    });

    // Fetch Users for assignment
    const { data: rawUsers = [] } = useQuery<Array<TenantUser | FlatUser>>({
        queryKey: ['users', 'options'],
        queryFn: async () => {
            const res = await api.get('/users');
            const payload = res.data as Array<TenantUser | FlatUser> | UsersResponse;
            if (Array.isArray(payload)) {
                return payload;
            }
            return payload.data ?? [];
        },
        enabled: isOpen
    });

    const users = useMemo(
        () =>
            rawUsers
                .map((member) => {
                    if (!member || typeof member !== "object") {
                        return null;
                    }
                    if ("user" in member && member.user) {
                        return {
                            id: member.user.id,
                            name: member.user.name,
                            email: member.user.email,
                        };
                    }
                    return member;
                })
                .filter((member): member is FlatUser => !!member && !!member.id),
        [rawUsers],
    );

    const updateTaskMutation = useMutation({
        mutationFn: async ({
            payload,
        }: {
            payload: UpdateTaskPayload;
            historyEntries: Array<Omit<TaskHistoryEntry, "id" | "timestamp">>;
        }) => {
            await api.patch(`/tasks/${taskId}`, payload);
        },
        onSuccess: (_data, variables) => {
            variables.historyEntries.forEach((entry) => appendTaskHistory(entry));
            queryClient.invalidateQueries({ queryKey: ['tasks'] });
            queryClient.invalidateQueries({ queryKey: ['task', taskId] });
            queryClient.invalidateQueries({ queryKey: ['events'] });
            if (taskId) {
                setHistoryEntries(getTaskHistory(taskId));
            }
            onClose();
        }
    });

    const { register, handleSubmit, setValue, watch, reset } = useForm<UpdateTaskFormValues>();

    // Watch fields to control Select components
    const watchedStatus = watch('status');
    const watchedPriority = watch('priority');
    const watchedAssigneeId = watch('assigneeId');

    useEffect(() => {
        if (task) {
            // Reset form with task data
            reset({
                title: task.title,
                description: task.description || '',
                status: task.status,
                priority: task.priority,
                assigneeId: task.assigneeId || 'unassigned',
                dueDate: task.dueDate ? format(new Date(task.dueDate), "yyyy-MM-dd'T'HH:mm") : ''
            });
        }
    }, [task, reset]);

    useEffect(() => {
        if (!taskId || !task) {
            setHistoryEntries([]);
            return;
        }

        ensureTaskCreatedHistory({
            id: task.id,
            title: task.title,
            createdAt: task.createdAt,
        });
        setHistoryEntries(getTaskHistory(taskId));
    }, [taskId, task]);

    const onSubmit = (data: UpdateTaskFormValues) => {
        if (!task || !taskId) return;

        const payload: UpdateTaskPayload = { ...data };
        const pendingHistoryEntries: Array<Omit<TaskHistoryEntry, "id" | "timestamp">> = [];

        const previousAssigneeId = task.assigneeId ?? null;
        const nextAssigneeId = data.assigneeId === "unassigned" ? null : data.assigneeId;
        const resolveAssigneeName = (assigneeId: string | null) => {
            if (!assigneeId) return "Unassigned";
            const match = users.find((member) => member.id === assigneeId);
            return match?.name || match?.email || "Unknown user";
        };

        if (task.status !== data.status) {
            pendingHistoryEntries.push({
                taskId,
                action: "STATUS_CHANGED",
                actor: "You",
                description: `Status moved from ${formatStatus(task.status)} to ${formatStatus(data.status)}.`,
            });
        }

        if (previousAssigneeId !== nextAssigneeId) {
            pendingHistoryEntries.push({
                taskId,
                action: "ASSIGNEE_CHANGED",
                actor: "You",
                description: `Assignee changed from ${resolveAssigneeName(previousAssigneeId)} to ${resolveAssigneeName(nextAssigneeId)}.`,
            });
        }

        const updates: string[] = [];
        if (task.title.trim() !== data.title.trim()) updates.push("title");
        if ((task.description || "").trim() !== data.description.trim()) updates.push("description");
        if (task.priority !== data.priority) {
            updates.push(`priority (${formatPriority(task.priority)} -> ${formatPriority(data.priority)})`);
        }
        const previousDueDate = toDateKey(task.dueDate);
        const nextDueDate = data.dueDate || "";
        if (previousDueDate !== nextDueDate) {
            updates.push(`due date/time (${previousDueDate || "none"} -> ${nextDueDate || "none"})`);
        }
        if (updates.length > 0) {
            pendingHistoryEntries.push({
                taskId,
                action: "UPDATED",
                actor: "You",
                description: `Updated ${updates.join(", ")}.`,
            });
        }

        if (payload.dueDate) {
            payload.dueDate = new Date(payload.dueDate).toISOString();
        } else {
            delete payload.dueDate;
        }
        if (payload.assigneeId === 'unassigned') payload.assigneeId = null;
        updateTaskMutation.mutate({ payload, historyEntries: pendingHistoryEntries });
    };

    return (
        <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <SheetContent className="w-[400px] sm:w-[540px] overflow-y-auto">
                <SheetHeader className="mb-6">
                    <SheetTitle>Task Details</SheetTitle>
                    <SheetDescription>View and edit task information.</SheetDescription>
                </SheetHeader>

                {isLoading ? (
                    <div className="flex items-center justify-center h-40 text-muted-foreground">Loading details...</div>
                ) : task ? (
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Project</Label>
                                <Input value={task.project?.name || "Unlinked"} readOnly />
                            </div>
                            <div className="space-y-2">
                                <Label>Client</Label>
                                <Input value={task.project?.client?.companyName || "Not linked"} readOnly />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Title</Label>
                            <Input {...register('title')} className="font-medium text-lg" required />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Status</Label>
                                <Select
                                    onValueChange={(v) => setValue('status', v as UpdateTaskFormValues["status"])}
                                    value={watchedStatus || task.status}
                                >
                                    <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="TODO">To Do</SelectItem>
                                        <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                                        <SelectItem value="REVIEW">Review</SelectItem>
                                        <SelectItem value="DONE">Done</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>Priority</Label>
                                <Select
                                    onValueChange={(v) => setValue('priority', v as UpdateTaskFormValues["priority"])}
                                    value={watchedPriority || task.priority}
                                >
                                    <SelectTrigger><SelectValue placeholder="Priority" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="LOW">Low</SelectItem>
                                        <SelectItem value="MEDIUM">Medium</SelectItem>
                                        <SelectItem value="HIGH">High</SelectItem>
                                        <SelectItem value="URGENT">Urgent</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Assignee</Label>
                            <Select onValueChange={(v) => setValue('assigneeId', v)} value={watchedAssigneeId}>
                                <SelectTrigger><SelectValue placeholder="Select Assignee" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="unassigned">Unassigned</SelectItem>
                                    {users.map((member) => (
                                        <SelectItem key={member.id} value={member.id}>
                                            {member.name || member.email}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>Description</Label>
                            <Textarea {...register('description')} className="min-h-[150px]" placeholder="Add a description..." />
                        </div>

                        <div className="space-y-2">
                            <Label>Due Date & Time</Label>
                            <Input type="datetime-local" {...register('dueDate')} />
                        </div>

                        <div className="space-y-2">
                            <Label>History</Label>
                            <div className="rounded-md border bg-muted/20 max-h-56 overflow-y-auto">
                                {historyEntries.length === 0 ? (
                                    <p className="p-3 text-sm text-muted-foreground">No history yet.</p>
                                ) : (
                                    <div className="divide-y">
                                        {historyEntries.map((entry) => (
                                            <div key={entry.id} className="p-3 space-y-1">
                                                <p className="text-sm font-medium">{entry.description}</p>
                                                <p className="text-xs text-muted-foreground">
                                                    {entry.actor} • {formatHistoryTimestamp(entry.timestamp)}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="pt-8 flex justify-end gap-2 border-t mt-4">
                            <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
                            <Button type="submit" disabled={updateTaskMutation.isPending}>
                                {updateTaskMutation.isPending ? 'Saving...' : 'Save Changes'}
                            </Button>
                        </div>
                    </form>
                ) : (
                    <div>Task not found</div>
                )}
            </SheetContent>
        </Sheet>
    );
}
