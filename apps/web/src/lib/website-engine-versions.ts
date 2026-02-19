export interface WebsiteEngineVersion {
  name: string;
  createdAt: string;
  clientId: string;
  clientName: string;
}

type WebsiteEngineVersionStore = Record<string, WebsiteEngineVersion[]>;

const WEBSITE_ENGINE_VERSION_STORAGE_KEY = "iugale-website-engine-versions";

export function readWebsiteEngineVersionStore(): WebsiteEngineVersionStore {
  try {
    const raw = localStorage.getItem(WEBSITE_ENGINE_VERSION_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};

    const store: WebsiteEngineVersionStore = {};
    for (const [clientId, values] of Object.entries(parsed as Record<string, unknown>)) {
      if (!Array.isArray(values)) continue;
      store[clientId] = values
        .map((entry) => {
          if (!entry || typeof entry !== "object") return null;
          const version = entry as Partial<WebsiteEngineVersion>;
          if (!version.name || !version.createdAt || !version.clientId || !version.clientName) return null;
          return {
            name: String(version.name),
            createdAt: String(version.createdAt),
            clientId: String(version.clientId),
            clientName: String(version.clientName),
          };
        })
        .filter((entry): entry is WebsiteEngineVersion => !!entry);
    }
    return store;
  } catch {
    return {};
  }
}

export function writeWebsiteEngineVersionStore(store: WebsiteEngineVersionStore): void {
  localStorage.setItem(WEBSITE_ENGINE_VERSION_STORAGE_KEY, JSON.stringify(store));
}

export function getWebsiteClientVersions(clientId: string): WebsiteEngineVersion[] {
  const store = readWebsiteEngineVersionStore();
  return store[clientId] || [];
}

export function saveWebsiteClientVersion(
  clientId: string,
  clientName: string,
  versionName: string,
): WebsiteEngineVersion[] {
  const store = readWebsiteEngineVersionStore();
  const entry: WebsiteEngineVersion = {
    name: versionName,
    createdAt: new Date().toISOString(),
    clientId,
    clientName,
  };
  const next = [entry, ...(store[clientId] || [])];
  store[clientId] = next;
  writeWebsiteEngineVersionStore(store);
  return next;
}

