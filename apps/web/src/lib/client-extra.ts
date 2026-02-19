export interface ClientExtraProfile {
  primaryContactPhone?: string;
  address?: string;
}

const CLIENT_EXTRA_STORAGE_KEY = "iugale-client-extra-v1";

function readMap(): Record<string, ClientExtraProfile> {
  try {
    const raw = localStorage.getItem(CLIENT_EXTRA_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, ClientExtraProfile>)
      : {};
  } catch {
    return {};
  }
}

function writeMap(next: Record<string, ClientExtraProfile>): void {
  localStorage.setItem(CLIENT_EXTRA_STORAGE_KEY, JSON.stringify(next));
}

export function getClientExtra(clientId: string): ClientExtraProfile {
  if (!clientId) return {};
  return readMap()[clientId] || {};
}

export function setClientExtra(clientId: string, extra: ClientExtraProfile): void {
  if (!clientId) return;
  const map = readMap();
  map[clientId] = extra;
  writeMap(map);
}
