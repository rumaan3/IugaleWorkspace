export interface EmployeeExtraProfile {
  phoneNumber?: string;
  employmentType?: "FULL_TIME" | "PART_TIME" | "CONTRACT" | "INTERN";
  workMode?: "WFO" | "WFH" | "HYBRID";
  workLocation?: string;
  shift?: string;
  reportingManager?: string;
  probationStatus?: "CONFIRMED" | "ON_PROBATION";
  emergencyContact?: string;
  hrNotes?: string;
}

const STORAGE_KEY = "iugale-employee-extra-v1";

function readMap(): Record<string, EmployeeExtraProfile> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as Record<string, EmployeeExtraProfile>) : {};
  } catch {
    return {};
  }
}

function writeMap(map: Record<string, EmployeeExtraProfile>): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
}

export function getEmployeeExtra(memberId: string): EmployeeExtraProfile {
  if (!memberId) return {};
  return readMap()[memberId] || {};
}

export function setEmployeeExtra(memberId: string, data: EmployeeExtraProfile): void {
  if (!memberId) return;
  const map = readMap();
  map[memberId] = data;
  writeMap(map);
}
