import { useEffect, useState, type HTMLAttributes } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
    DndContext,
    DragOverlay,
    useDraggable,
    useDroppable,
    DragEndEvent,
    DragStartEvent,
    PointerSensor,
    closestCenter,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import { api } from "@/lib/api";
import { appendTaskHistory } from "@/lib/task-history";
import { Plus, GripVertical } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useToast } from "@/hooks/use-toast";
import { TaskDetails } from "./TaskDetails";
import { CreateTaskSheet } from "./CreateTaskSheet";
import { TaskAnalyticsSheet } from "./TaskAnalyticsSheet";

// Types
type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE';

interface Task {
    id: string;
    title: string;
    description: string;
    status: TaskStatus;
    priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
    projectId: string;
    assignee: {
        id: string;
        name: string | null;
        avatarUrl: string;
    } | null;
    project: {
        id: string;
        name: string;
    } | null;
}

interface TeamMember {
    id: string;
    role: string;
    user?: {
        id: string;
        name?: string | null;
    };
}

const STATUS_COLUMNS: { id: TaskStatus; label: string; color: string }[] = [
    { id: 'TODO', label: 'To Do', color: 'bg-slate-100 dark:bg-slate-800' },
    { id: 'IN_PROGRESS', label: 'In Progress', color: 'bg-blue-50 dark:bg-blue-950' },
    { id: 'REVIEW', label: 'Review', color: 'bg-amber-50 dark:bg-amber-950' },
    { id: 'DONE', label: 'Done', color: 'bg-green-50 dark:bg-green-950' },
];

function getCurrentUserIdFromToken(): string | null {
    const token = localStorage.getItem("token");
    if (!token) return null;

    const parts = token.split(".");
    if (parts.length < 2) return null;

    try {
        const normalized = parts[1].replace(/-/g, "+").replace(/_/g, "/");
        const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
        const payload = JSON.parse(
            atob(padded),
        ) as { sub?: string };
        return payload.sub || null;
    } catch {
        return null;
    }
}

function TaskCard({
    task,
    isOverlay,
    onClick,
    dragHandleProps,
}: {
    task: Task;
    isOverlay?: boolean;
    onClick?: () => void;
    dragHandleProps?: HTMLAttributes<HTMLButtonElement>;
}) {
    const assigneeInitial = task.assignee?.name?.trim()?.[0]?.toUpperCase() ?? "U";

    return (
        <Card
            onClick={onClick}
            className={`hover:shadow-md transition-shadow ${isOverlay ? 'shadow-xl rotate-2 opacity-90' : ''} ${onClick ? 'cursor-pointer' : ''}`}
        >
            <CardContent className="p-3 space-y-2">
                <div className="flex justify-between items-start gap-2">
                    <span className="text-sm font-medium leading-tight">{task.title}</span>
                    {dragHandleProps ? (
                        <button
                            type="button"
                            {...dragHandleProps}
                            onClick={(event) => event.stopPropagation()}
                            className="h-6 w-6 inline-flex items-center justify-center rounded-sm text-muted-foreground opacity-60 hover:opacity-100 cursor-grab active:cursor-grabbing touch-none"
                            aria-label="Drag task"
                        >
                            <GripVertical className="h-4 w-4 shrink-0" />
                        </button>
                    ) : (
                        <GripVertical className="h-4 w-4 text-muted-foreground shrink-0 opacity-50" />
                    )}
                </div>

                <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-2">
                        {task.assignee ? (
                            <Avatar className="h-6 w-6">
                                <AvatarImage src={task.assignee.avatarUrl} />
                                <AvatarFallback className="text-[10px]">{assigneeInitial}</AvatarFallback>
                            </Avatar>
                        ) : (
                            <div className="h-6 w-6 rounded-full bg-muted flex items-center justify-center">
                                <span className="text-[10px] text-muted-foreground">?</span>
                            </div>
                        )}
                        <Badge variant="outline" className="text-[10px] px-1.5 h-5 font-normal truncate max-w-[100px]">
                            {task.project?.name || "Unlinked"}
                        </Badge>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

function DraggableTaskCard({ task, onClick }: { task: Task; onClick: () => void }) {
    const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
        id: task.id,
        data: task,
    });

    return (
        <div ref={setNodeRef} className="mb-3" style={isDragging ? { opacity: 0 } : undefined}>
            <TaskCard task={task} onClick={onClick} dragHandleProps={{ ...attributes, ...listeners }} />
        </div>
    );
}

function KanbanColumn({ id, title, tasks, onTaskClick }: { id: string, title: string, tasks: Task[], onTaskClick: (id: string) => void }) {
    const { setNodeRef } = useDroppable({
        id: id,
    });

    return (
        <div ref={setNodeRef} className="flex-1 min-w-[280px] bg-muted/30 rounded-lg p-3 flex flex-col h-full border border-border/50">
            <div className="flex items-center justify-between mb-3 px-1">
                <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                    {title}
                    <Badge variant="secondary" className="ml-2 h-5 min-w-5 justify-center px-1 rounded-full text-xs">
                        {tasks.length}
                    </Badge>
                </h3>
                <Button variant="ghost" size="icon" className="h-6 w-6 rounded-full hover:bg-background/80">
                    <Plus className="h-3.5 w-3.5" />
                </Button>
            </div>

            <div className="flex-1 overflow-y-auto px-1 -mx-1 pb-4">
                {tasks.map(task => (
                    <DraggableTaskCard key={task.id} task={task} onClick={() => onTaskClick(task.id)} />
                ))}
            </div>
        </div>
    );
}

function TaskQuickOptionsSheet({
    open,
    task,
    onClose,
    onOpenDetails,
    onMoveStatus,
    canDeleteTask,
    onDeleteTask,
    isDeleting,
}: {
    open: boolean;
    task: Task | null;
    onClose: () => void;
    onOpenDetails: (taskId: string) => void;
    onMoveStatus: (task: Task, status: TaskStatus) => void;
    canDeleteTask: boolean;
    onDeleteTask: (task: Task) => void;
    isDeleting: boolean;
}) {
    return (
        <Sheet open={open} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
            <SheetContent className="w-[360px] sm:w-[420px]">
                <SheetHeader>
                    <SheetTitle>Task Options</SheetTitle>
                    <SheetDescription>Choose an action for this task.</SheetDescription>
                </SheetHeader>

                {task ? (
                    <div className="mt-6 space-y-5">
                        <div className="rounded-md border p-3 space-y-2">
                            <p className="text-sm font-semibold">{task.title}</p>
                            <p className="text-xs text-muted-foreground">{task.project?.name || "Unlinked project"}</p>
                            <Badge variant="secondary" className="text-xs">
                                {STATUS_COLUMNS.find((column) => column.id === task.status)?.label || "To Do"}
                            </Badge>
                        </div>

                        <Button className="w-full" onClick={() => onOpenDetails(task.id)}>
                            Open Task Details
                        </Button>

                        <div className="space-y-2">
                            <p className="text-sm font-medium">Move To</p>
                            <div className="grid grid-cols-2 gap-2">
                                {STATUS_COLUMNS.map((column) => (
                                    <Button
                                        key={column.id}
                                        type="button"
                                        variant={task.status === column.id ? "default" : "outline"}
                                        disabled={task.status === column.id}
                                        onClick={() => onMoveStatus(task, column.id)}
                                    >
                                        {column.label}
                                    </Button>
                                ))}
                            </div>
                        </div>

                        {canDeleteTask && (
                            <div className="pt-2 border-t">
                                <Button
                                    type="button"
                                    variant="destructive"
                                    className="w-full"
                                    onClick={() => onDeleteTask(task)}
                                    disabled={isDeleting}
                                >
                                    {isDeleting ? "Deleting..." : "Delete Task"}
                                </Button>
                            </div>
                        )}
                    </div>
                ) : (
                    <p className="mt-6 text-sm text-muted-foreground">Task not found.</p>
                )}
            </SheetContent>
        </Sheet>
    );
}

export default function TasksPage() {
    const queryClient = useQueryClient();
    const { toast } = useToast();
    const [activeId, setActiveId] = useState<string | null>(null);
    const [boardTasks, setBoardTasks] = useState<Task[]>([]);
    const [optionsTaskId, setOptionsTaskId] = useState<string | null>(null);
    const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isAnalyticsOpen, setIsAnalyticsOpen] = useState(false);
    const currentUserId = getCurrentUserIdFromToken();
    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 6,
            },
        }),
    );

    const { data: tasks = [], isLoading } = useQuery<Task[]>({
        queryKey: ['tasks'],
        queryFn: async () => {
            const res = await api.get('/tasks');
            const payload = Array.isArray(res.data) ? res.data : [];
            return payload.map((item: any): Task => ({
                id: item?.id ?? "",
                title: item?.title ?? "Untitled Task",
                description: item?.description ?? "",
                status: STATUS_COLUMNS.some((col) => col.id === item?.status) ? item.status : "TODO",
                priority: ["LOW", "MEDIUM", "HIGH", "URGENT"].includes(item?.priority) ? item.priority : "MEDIUM",
                projectId: item?.projectId ?? "",
                assignee: item?.assignee
                    ? {
                        id: item.assignee.id ?? "",
                        name: item.assignee.name ?? null,
                        avatarUrl: item.assignee.avatarUrl ?? "",
                    }
                    : null,
                project: item?.project
                    ? {
                        id: item.project.id ?? "",
                        name: item.project.name ?? "Unlinked",
                    }
                    : null,
            })).filter((task) => !!task.id);
        }
    });

    const { data: teamMembers = [] } = useQuery<TeamMember[]>({
        queryKey: ["users", "task-permissions"],
        queryFn: async () => {
            const res = await api.get("/users");
            return Array.isArray(res.data) ? (res.data as TeamMember[]) : [];
        },
    });

    const currentRole =
        teamMembers.find((member) => member.user?.id === currentUserId)?.role || "";
    const canDeleteTask = currentRole === "SUPER_ADMIN" || currentRole === "MANAGER";

    useEffect(() => {
        setBoardTasks(tasks);
    }, [tasks]);

    const updateStatusMutation = useMutation({
        mutationFn: async ({
            id,
            status,
        }: {
            id: string;
            status: TaskStatus;
            previousStatus: TaskStatus;
            assigneeName?: string | null;
        }) => {
            await api.patch(`/tasks/${id}`, { status });
        },
        onError: (_error, variables) => {
            setBoardTasks((prev) =>
                prev.map((task) =>
                    task.id === variables.id ? { ...task, status: variables.previousStatus } : task
                ),
            );
        },
        onSuccess: (_data, variables) => {
            const assigneeDetail = variables.assigneeName ? ` Assignee: ${variables.assigneeName}.` : "";
            appendTaskHistory({
                taskId: variables.id,
                action: "STATUS_CHANGED",
                actor: "You",
                description: `Status moved from ${variables.previousStatus.replace("_", " ")} to ${variables.status.replace("_", " ")}.${assigneeDetail}`,
            });
            queryClient.invalidateQueries({ queryKey: ['tasks'] });
        }
    });

    const deleteTaskMutation = useMutation({
        mutationFn: async ({ id }: { id: string }) => {
            await api.delete(`/tasks/${id}`);
        },
        onMutate: async ({ id }) => {
            const previousTasks = boardTasks;
            setBoardTasks((prev) => prev.filter((task) => task.id !== id));
            return { previousTasks };
        },
        onError: (error: any, _variables, context) => {
            if (context?.previousTasks) {
                setBoardTasks(context.previousTasks);
            }
            toast({
                title: "Delete Failed",
                description: error?.response?.data?.message || "Only Super Admin or Manager can delete tasks.",
                variant: "destructive",
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] });
            toast({
                title: "Task Deleted",
                description: "Task removed successfully.",
            });
            setOptionsTaskId(null);
            setSelectedTaskId(null);
        },
    });

    const moveTaskToStatus = (task: Task, newStatus: TaskStatus) => {
        if (task.status === newStatus) return;
        const previousStatus = task.status;
        setBoardTasks((prev) =>
            prev.map((item) =>
                item.id === task.id ? { ...item, status: newStatus } : item,
            ),
        );
        updateStatusMutation.mutate({
            id: task.id,
            status: newStatus,
            previousStatus,
            assigneeName: task.assignee?.name ?? null,
        });
    };

    const handleDragStart = (event: DragStartEvent) => {
        setActiveId(String(event.active.id));
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        if (over && active.id && over.id) {
            const taskId = active.id as string;
            // The column ID is the status
            const newStatus = over.id as TaskStatus;

            // Only update if dropping onto a column (which has a status ID)
            // If dropping onto another task, we would need to find that task's column, but useDroppable is on the column div.
            // If the user drops ON a task card, over.id will be the task ID if the task card was droppable.
            // But here only KanbanColumn is droppable? No, task cards are draggable.
            // Wait, if I drop on a TaskCard which is NOT droppable, does over.id return closest droppable container?
            // dnd-kit: if droppable containers are nested or overlapping...
            // Simple approach: Only Columns are Droppable. Draggables are NOT Droppable.
            // So over.id should always be the Column ID.

            // Check if status actually changed
            const task = boardTasks.find((t: Task) => t.id === taskId);
            if (task && task.status !== newStatus && STATUS_COLUMNS.some(c => c.id === newStatus)) {
                moveTaskToStatus(task, newStatus);
            }
        }
        setActiveId(null);
    };

    const handleOpenTaskDetails = (taskId: string) => {
        setOptionsTaskId(null);
        setSelectedTaskId(taskId);
    };

    const handleOptionTaskMove = (task: Task, status: TaskStatus) => {
        moveTaskToStatus(task, status);
        setOptionsTaskId(null);
    };

    const handleDeleteTask = (task: Task) => {
        if (!canDeleteTask) {
            toast({
                title: "Not Allowed",
                description: "Only Super Admin or Manager can delete tasks.",
                variant: "destructive",
            });
            return;
        }

        const confirmed = window.confirm(`Delete task "${task.title}"? This cannot be undone.`);
        if (!confirmed) return;
        deleteTaskMutation.mutate({ id: task.id });
    };

    const activeTask = activeId ? boardTasks.find((t: Task) => t.id === activeId) : null;
    const optionsTask = optionsTaskId ? boardTasks.find((task) => task.id === optionsTaskId) || null : null;

    if (isLoading) return <div className="p-8 text-center text-muted-foreground">Loading tasks...</div>;

    return (
        <div className="h-[calc(100vh-8rem)] flex flex-col">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Tasks</h1>
                    <p className="text-muted-foreground mt-1">Manage tasks across all projects</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" onClick={() => setIsAnalyticsOpen(true)}>
                        Analytics
                    </Button>
                    <Button className="gap-2" onClick={() => setIsCreateOpen(true)}>
                        <Plus className="h-4 w-4" />
                        Add Task
                    </Button>
                </div>
            </div>

            <DndContext
                sensors={sensors}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
                onDragCancel={() => setActiveId(null)}
                collisionDetection={closestCenter}
            >
                <div className="flex-1 flex gap-4 overflow-x-auto pb-4 items-stretch">
                    {STATUS_COLUMNS.map(col => (
                        <KanbanColumn
                            key={col.id}
                            id={col.id}
                            title={col.label}
                            tasks={boardTasks.filter((t: Task) => t.status === col.id)}
                            onTaskClick={setOptionsTaskId}
                        />
                    ))}
                </div>

                <DragOverlay>
                    {activeTask ? <TaskCard task={activeTask} isOverlay /> : null}
                </DragOverlay>
            </DndContext>

            <TaskDetails taskId={selectedTaskId} isOpen={!!selectedTaskId} onClose={() => setSelectedTaskId(null)} />
            <TaskQuickOptionsSheet
                open={!!optionsTaskId}
                task={optionsTask}
                onClose={() => setOptionsTaskId(null)}
                onOpenDetails={handleOpenTaskDetails}
                onMoveStatus={handleOptionTaskMove}
                canDeleteTask={canDeleteTask}
                onDeleteTask={handleDeleteTask}
                isDeleting={deleteTaskMutation.isPending}
            />
            <CreateTaskSheet isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} />
            <TaskAnalyticsSheet isOpen={isAnalyticsOpen} onClose={() => setIsAnalyticsOpen(false)} />
        </div>
    );
}
