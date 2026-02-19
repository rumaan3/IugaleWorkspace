export type EstimateStatus = "DRAFT" | "SENT" | "APPROVED" | "REJECTED";

export interface EstimateVersion {
  id: string;
  version: number;
  title: string;
  content: string;
  amount: number;
  status: EstimateStatus;
  updatedAt: string;
}

export interface EstimateRecord {
  id: string;
  estimateNumber: string;
  clientName: string;
  clientEmail: string;
  issueDate: string;
  createdAt: string;
  updatedAt: string;
  versions: EstimateVersion[];
}

export interface CreateEstimateInput {
  clientName: string;
  clientEmail: string;
  issueDate: string;
  title?: string;
  amount: number;
}

const ESTIMATE_STORAGE_KEY = "iugale-estimates-v2";

function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function numberFromEstimateCode(value: string): number {
  const digits = value.replace(/\D/g, "");
  return Number(digits || "0");
}

function seedData(): EstimateRecord[] {
  const now = new Date().toISOString();
  return [
    {
      id: "est-rec-101",
      estimateNumber: "EST-101",
      clientName: "Acme Corp",
      clientEmail: "billing@acme.com",
      issueDate: new Date().toISOString().slice(0, 10),
      createdAt: now,
      updatedAt: now,
      versions: [
        {
          id: "est-rec-101-v1",
          version: 1,
          title: "SEO and Content Plan",
          content:
            "<p>Monthly SEO optimization and content production for campaign growth.</p>",
          amount: 5000,
          status: "SENT",
          updatedAt: now,
        },
        {
          id: "est-rec-101-v2",
          version: 2,
          title: "SEO and Content Plan (Revised)",
          content:
            "<p>Updated scope with backlink outreach and additional competitor analysis.</p>",
          amount: 6200,
          status: "DRAFT",
          updatedAt: now,
        },
      ],
    },
    {
      id: "est-rec-102",
      estimateNumber: "EST-102",
      clientName: "Globex",
      clientEmail: "finance@globex.com",
      issueDate: new Date().toISOString().slice(0, 10),
      createdAt: now,
      updatedAt: now,
      versions: [
        {
          id: "est-rec-102-v1",
          version: 1,
          title: "Performance Marketing Setup",
          content:
            "<p>Paid media strategy with campaign structure, ad setup, and weekly reporting.</p>",
          amount: 12500,
          status: "DRAFT",
          updatedAt: now,
        },
      ],
    },
  ];
}

function readRecords(): EstimateRecord[] {
  if (typeof window === "undefined") return seedData();
  try {
    const raw = localStorage.getItem(ESTIMATE_STORAGE_KEY);
    if (!raw) {
      const initial = seedData();
      localStorage.setItem(ESTIMATE_STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as EstimateRecord[]) : seedData();
  } catch {
    return seedData();
  }
}

function writeRecords(records: EstimateRecord[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(ESTIMATE_STORAGE_KEY, JSON.stringify(records));
}

export function getLatestVersion(record: EstimateRecord): EstimateVersion {
  return record.versions.reduce((latest, current) =>
    current.version > latest.version ? current : latest,
  );
}

export function getEstimateRecords(): EstimateRecord[] {
  return readRecords().sort((a, b) => {
    const aDate = new Date(a.updatedAt).getTime();
    const bDate = new Date(b.updatedAt).getTime();
    return bDate - aDate;
  });
}

export function getEstimateRecordById(recordId: string): EstimateRecord | null {
  return getEstimateRecords().find((record) => record.id === recordId) || null;
}

export function createEstimateRecord(input: CreateEstimateInput): EstimateRecord {
  const records = readRecords();
  const maxCode = records.reduce((max, item) => {
    return Math.max(max, numberFromEstimateCode(item.estimateNumber));
  }, 100);
  const nextEstimateNumber = `EST-${maxCode + 1}`;
  const now = new Date().toISOString();
  const recordId = createId();
  const firstVersion: EstimateVersion = {
    id: createId(),
    version: 1,
    title: input.title || `Estimate for ${input.clientName}`,
    content: "<p>Enter estimate details here.</p>",
    amount: input.amount,
    status: "DRAFT",
    updatedAt: now,
  };
  const nextRecord: EstimateRecord = {
    id: recordId,
    estimateNumber: nextEstimateNumber,
    clientName: input.clientName,
    clientEmail: input.clientEmail,
    issueDate: input.issueDate,
    createdAt: now,
    updatedAt: now,
    versions: [firstVersion],
  };
  writeRecords([nextRecord, ...records]);
  return nextRecord;
}

export function updateEstimateVersion(
  recordId: string,
  versionId: string,
  patch: Partial<Pick<EstimateVersion, "title" | "content" | "amount" | "status">>,
): EstimateRecord | null {
  const records = readRecords();
  const target = records.find((item) => item.id === recordId);
  if (!target) return null;
  const now = new Date().toISOString();
  target.versions = target.versions.map((version) => {
    if (version.id !== versionId) return version;
    return {
      ...version,
      ...patch,
      updatedAt: now,
    };
  });
  target.updatedAt = now;
  writeRecords(records);
  return target;
}

export function createNewEstimateVersion(
  recordId: string,
  fromVersionId?: string,
): { record: EstimateRecord; version: EstimateVersion } | null {
  const records = readRecords();
  const target = records.find((item) => item.id === recordId);
  if (!target) return null;
  const baseVersion =
    target.versions.find((item) => item.id === fromVersionId) || getLatestVersion(target);
  const now = new Date().toISOString();
  const nextVersion: EstimateVersion = {
    ...baseVersion,
    id: createId(),
    version: Math.max(...target.versions.map((item) => item.version)) + 1,
    status: "DRAFT",
    updatedAt: now,
  };
  target.versions = [...target.versions, nextVersion];
  target.updatedAt = now;
  writeRecords(records);
  return { record: target, version: nextVersion };
}
