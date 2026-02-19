export type AssignmentMode = "EMPLOYEES" | "GROUP";

export interface ProjectUiMeta {
  assignmentMode: AssignmentMode;
  assignedEmployees: string[];
  assignedGroup: string;
  managerNames: string[];
}

const PROJECT_TYPES_STORAGE_KEY = "iugale-project-types-v1";
const PROJECT_META_STORAGE_KEY = "iugale-project-meta-v1";

const DEFAULT_PROJECT_TYPES = [
  "Marketing",
  "SEO",
  "Design",
  "Software",
  "AI Development",
];

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function getProjectTypes(): string[] {
  const stored = safeReadJson<string[]>(PROJECT_TYPES_STORAGE_KEY, DEFAULT_PROJECT_TYPES);
  const sanitized = stored
    .filter((item) => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);

  if (sanitized.length === 0) {
    return [...DEFAULT_PROJECT_TYPES];
  }

  return Array.from(new Set([...DEFAULT_PROJECT_TYPES, ...sanitized]));
}

export function saveProjectTypes(types: string[]): void {
  const cleaned = Array.from(
    new Set(types.map((item) => item.trim()).filter(Boolean)),
  );
  localStorage.setItem(PROJECT_TYPES_STORAGE_KEY, JSON.stringify(cleaned));
}

export function addProjectType(typeName: string): string[] {
  const current = getProjectTypes();
  const next = Array.from(new Set([...current, typeName.trim()])).filter(Boolean);
  saveProjectTypes(next);
  return next;
}

export function getProjectMetaMap(): Record<string, ProjectUiMeta> {
  return safeReadJson<Record<string, ProjectUiMeta>>(PROJECT_META_STORAGE_KEY, {});
}

export function saveProjectUiMeta(projectId: string, meta: ProjectUiMeta): void {
  const current = getProjectMetaMap();
  current[projectId] = meta;
  localStorage.setItem(PROJECT_META_STORAGE_KEY, JSON.stringify(current));
}

export function getProjectUiMeta(projectId: string): ProjectUiMeta | null {
  const map = getProjectMetaMap();
  return map[projectId] || null;
}
