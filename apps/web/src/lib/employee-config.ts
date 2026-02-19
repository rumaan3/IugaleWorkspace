const DISABLED_EMPLOYEE_IDS_STORAGE_KEY = "iugale-disabled-employee-ids";

export function readDisabledEmployeeIds(): string[] {
  try {
    const raw = localStorage.getItem(DISABLED_EMPLOYEE_IDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((value): value is string => typeof value === "string");
  } catch {
    return [];
  }
}

export function writeDisabledEmployeeIds(ids: string[]): void {
  localStorage.setItem(
    DISABLED_EMPLOYEE_IDS_STORAGE_KEY,
    JSON.stringify(Array.from(new Set(ids))),
  );
}
