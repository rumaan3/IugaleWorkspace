export type MemberStatus = "ACTIVE" | "INVITED" | "INACTIVE";

export interface GroupMemberRecord {
  id: string;
  name: string;
  email: string;
  designation: string;
  department: string;
  status: MemberStatus;
  workMode: "WFO" | "WFH" | "HYBRID";
}

export interface GroupRecord {
  id: string;
  name: string;
  description: string;
  purpose: string;
  createdAt: string;
  owner: string;
  managers: string[];
  members: GroupMemberRecord[];
  assignedProjects: string[];
  permissions: Array<{
    module: string;
    canView: boolean;
    canEdit: boolean;
    canApprove: boolean;
  }>;
}

const GROUPS: GroupRecord[] = [
  {
    id: "GRP-MKT-01",
    name: "Marketing Team",
    description: "Content and ads team.",
    purpose: "Owns social media planning, campaign execution, and performance reporting.",
    createdAt: "Mar 15, 2023",
    owner: "Ananya Rao",
    managers: ["Ananya Rao", "Mehul Sharma"],
    members: [
      {
        id: "MEM-001",
        name: "Aisha Khan",
        email: "aisha.khan@iugale.com",
        designation: "Content Strategist",
        department: "Marketing",
        status: "ACTIVE",
        workMode: "HYBRID",
      },
      {
        id: "MEM-002",
        name: "Rohan Patel",
        email: "rohan.patel@iugale.com",
        designation: "Performance Marketer",
        department: "Marketing",
        status: "ACTIVE",
        workMode: "WFO",
      },
      {
        id: "MEM-003",
        name: "Elena Dsouza",
        email: "elena.dsouza@iugale.com",
        designation: "Social Media Executive",
        department: "Marketing",
        status: "INVITED",
        workMode: "WFH",
      },
    ],
    assignedProjects: ["Acme Growth Sprint", "Stark Brand Campaign", "Globex Launch Calendar"],
    permissions: [
      { module: "Projects", canView: true, canEdit: true, canApprove: false },
      { module: "Tasks", canView: true, canEdit: true, canApprove: true },
      { module: "Marketing Calendar", canView: true, canEdit: true, canApprove: true },
      { module: "Financials", canView: true, canEdit: false, canApprove: false },
    ],
  },
  {
    id: "GRP-ENG-01",
    name: "Developers",
    description: "Frontend and backend engineers.",
    purpose: "Builds and maintains internal products, websites, and automation systems.",
    createdAt: "Jan 09, 2023",
    owner: "Vikram Iyer",
    managers: ["Vikram Iyer"],
    members: [
      {
        id: "MEM-010",
        name: "Niharika Das",
        email: "niharika.das@iugale.com",
        designation: "Frontend Engineer",
        department: "Engineering",
        status: "ACTIVE",
        workMode: "HYBRID",
      },
      {
        id: "MEM-011",
        name: "Rahul Verma",
        email: "rahul.verma@iugale.com",
        designation: "Backend Engineer",
        department: "Engineering",
        status: "ACTIVE",
        workMode: "WFO",
      },
    ],
    assignedProjects: ["Internal Workflow Platform", "Client Portal v2"],
    permissions: [
      { module: "Projects", canView: true, canEdit: true, canApprove: false },
      { module: "Tasks", canView: true, canEdit: true, canApprove: true },
      { module: "Credentials", canView: true, canEdit: false, canApprove: false },
      { module: "Financials", canView: false, canEdit: false, canApprove: false },
    ],
  },
];

export function getGroups(): GroupRecord[] {
  return GROUPS;
}

export function getGroupById(groupId: string): GroupRecord | null {
  return GROUPS.find((group) => group.id === groupId) || null;
}
