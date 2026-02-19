export type NoticeType = "Announcement" | "Policy" | "General";
export type NoticePriority = "High" | "Medium" | "Low";
export type NoticeStatus = "Published" | "Draft" | "Archived";

export interface NoticeRecord {
  id: string;
  title: string;
  type: NoticeType;
  priority: NoticePriority;
  status: NoticeStatus;
  author: string;
  authorRole: string;
  publishedAt: string;
  effectiveUntil?: string | null;
  audience: string;
  tags: string[];
  summary: string;
  content: string;
  attachments: Array<{
    name: string;
    type: string;
    size: string;
  }>;
  engagement: {
    totalAudience: number;
    viewed: number;
    acknowledged: number;
  };
}

const NOTICES: NoticeRecord[] = [
  {
    id: "N-1001",
    title: "Office Holiday - Diwali",
    type: "Announcement",
    priority: "High",
    status: "Published",
    author: "Priya Nair",
    authorRole: "HR Manager",
    publishedAt: "Oct 20, 2023",
    effectiveUntil: "Oct 25, 2023",
    audience: "All Employees",
    tags: ["holiday", "hr", "operations"],
    summary: "The office will remain closed on Oct 24th for Diwali.",
    content:
      "All offices will remain closed on October 24th due to Diwali. Critical operations teams should coordinate with reporting managers for emergency coverage. Work resumes on October 25th as per regular schedule.",
    attachments: [
      { name: "Holiday_Calendar_Q4.pdf", type: "PDF", size: "228 KB" },
    ],
    engagement: {
      totalAudience: 62,
      viewed: 56,
      acknowledged: 41,
    },
  },
  {
    id: "N-1002",
    title: "New Health Insurance Policy",
    type: "Policy",
    priority: "Medium",
    status: "Published",
    author: "Arun Menon",
    authorRole: "Admin Lead",
    publishedAt: "Oct 15, 2023",
    effectiveUntil: null,
    audience: "All Employees",
    tags: ["policy", "insurance", "benefits"],
    summary: "Health insurance provider has been updated for the new cycle.",
    content:
      "From November onward, employee health insurance will be serviced by a new provider. Coverage terms and claim workflow are attached. Please review the document and complete acknowledgment before the end of the month.",
    attachments: [
      { name: "Insurance_Policy_2023_24.pdf", type: "PDF", size: "1.2 MB" },
      { name: "Claims_Workflow.png", type: "Image", size: "340 KB" },
    ],
    engagement: {
      totalAudience: 62,
      viewed: 49,
      acknowledged: 33,
    },
  },
];

export function getNotices(): NoticeRecord[] {
  return NOTICES;
}

export function getNoticeById(noticeId: string): NoticeRecord | null {
  return NOTICES.find((notice) => notice.id === noticeId) || null;
}
