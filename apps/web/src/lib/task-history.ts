export type TaskHistoryAction =
  | "CREATED"
  | "STATUS_CHANGED"
  | "ASSIGNEE_CHANGED"
  | "UPDATED";

export interface TaskHistoryEntry {
  id: string;
  taskId: string;
  action: TaskHistoryAction;
  description: string;
  actor: string;
  timestamp: string;
}

const TASK_HISTORY_STORAGE_KEY = "iugale-task-history-v1";

function readTaskHistory(): TaskHistoryEntry[] {
  try {
    const raw = localStorage.getItem(TASK_HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as TaskHistoryEntry[]) : [];
  } catch {
    return [];
  }
}

function writeTaskHistory(entries: TaskHistoryEntry[]): void {
  localStorage.setItem(TASK_HISTORY_STORAGE_KEY, JSON.stringify(entries));
}

function createHistoryId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function appendTaskHistory(entry: Omit<TaskHistoryEntry, "id" | "timestamp"> & { timestamp?: string }): void {
  const entries = readTaskHistory();
  const nextEntry: TaskHistoryEntry = {
    id: createHistoryId(),
    timestamp: entry.timestamp || new Date().toISOString(),
    taskId: entry.taskId,
    action: entry.action,
    description: entry.description,
    actor: entry.actor,
  };
  entries.push(nextEntry);
  writeTaskHistory(entries);
}

export function getTaskHistory(taskId: string): TaskHistoryEntry[] {
  return readTaskHistory()
    .filter((entry) => entry.taskId === taskId)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

export function ensureTaskCreatedHistory(task: {
  id: string;
  title: string;
  createdAt?: string;
}): void {
  const entries = readTaskHistory();
  const exists = entries.some((entry) => entry.taskId === task.id && entry.action === "CREATED");
  if (exists) return;

  entries.push({
    id: createHistoryId(),
    taskId: task.id,
    action: "CREATED",
    description: `Task created: ${task.title}`,
    actor: "System",
    timestamp: task.createdAt || new Date().toISOString(),
  });

  writeTaskHistory(entries);
}
