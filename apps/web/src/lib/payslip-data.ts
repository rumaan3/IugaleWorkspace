export type PayslipStatus = "Processed" | "Paid" | "On Hold";

export interface PayslipRecord {
  id: string;
  period: string;
  paymentDate: string;
  status: PayslipStatus;
  employee: {
    name: string;
    employeeCode: string;
    designation: string;
    department: string;
    workEmail: string;
    bankAccount: string;
    pan: string;
    uan: string;
  };
  attendance: {
    workingDays: number;
    presentDays: number;
    paidLeaveDays: number;
    lopDays: number;
    overtimeHours: number;
  };
  earnings: {
    basic: number;
    hra: number;
    specialAllowance: number;
    bonus: number;
    other: number;
  };
  deductions: {
    providentFund: number;
    professionalTax: number;
    taxDeducted: number;
    loanRecovery: number;
    other: number;
  };
  notes: string[];
}

const PAYSLIPS: PayslipRecord[] = [
  {
    id: "PAY-OCT-001",
    period: "October 2023",
    paymentDate: "Oct 31, 2023",
    status: "Processed",
    employee: {
      name: "John Carter",
      employeeCode: "EMP-0042",
      designation: "Senior Marketing Manager",
      department: "Marketing",
      workEmail: "john.carter@iugale.com",
      bankAccount: "XXXXXX4591",
      pan: "ABCDE1234K",
      uan: "100234567890",
    },
    attendance: {
      workingDays: 23,
      presentDays: 22,
      paidLeaveDays: 1,
      lopDays: 0,
      overtimeHours: 6,
    },
    earnings: {
      basic: 2600,
      hra: 900,
      specialAllowance: 600,
      bonus: 250,
      other: 150,
    },
    deductions: {
      providentFund: 220,
      professionalTax: 20,
      taxDeducted: 50,
      loanRecovery: 0,
      other: 10,
    },
    notes: [
      "Performance bonus included for Q4 campaign delivery.",
      "No loss-of-pay deduction for this period.",
    ],
  },
  {
    id: "PAY-SEP-001",
    period: "September 2023",
    paymentDate: "Sep 30, 2023",
    status: "Paid",
    employee: {
      name: "John Carter",
      employeeCode: "EMP-0042",
      designation: "Senior Marketing Manager",
      department: "Marketing",
      workEmail: "john.carter@iugale.com",
      bankAccount: "XXXXXX4591",
      pan: "ABCDE1234K",
      uan: "100234567890",
    },
    attendance: {
      workingDays: 21,
      presentDays: 20,
      paidLeaveDays: 1,
      lopDays: 0,
      overtimeHours: 4,
    },
    earnings: {
      basic: 2600,
      hra: 900,
      specialAllowance: 600,
      bonus: 150,
      other: 100,
    },
    deductions: {
      providentFund: 220,
      professionalTax: 20,
      taxDeducted: 40,
      loanRecovery: 0,
      other: 10,
    },
    notes: [
      "Paid to salary account on scheduled payroll cycle.",
      "All attendance data verified by HR.",
    ],
  },
];

export function getPayslips(): PayslipRecord[] {
  return PAYSLIPS;
}

export function getPayslipById(payslipId: string): PayslipRecord | null {
  return PAYSLIPS.find((payslip) => payslip.id === payslipId) || null;
}

export function getPayslipNetPay(payslip: PayslipRecord): number {
  const earnings =
    payslip.earnings.basic +
    payslip.earnings.hra +
    payslip.earnings.specialAllowance +
    payslip.earnings.bonus +
    payslip.earnings.other;
  const deductions =
    payslip.deductions.providentFund +
    payslip.deductions.professionalTax +
    payslip.deductions.taxDeducted +
    payslip.deductions.loanRecovery +
    payslip.deductions.other;
  return Number((earnings - deductions).toFixed(2));
}
