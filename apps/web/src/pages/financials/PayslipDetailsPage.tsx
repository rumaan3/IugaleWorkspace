import { Link, useParams } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Download, Mail, Printer } from "lucide-react";
import { formatCurrency, usePreferredCurrency } from "@/lib/currency";
import { getPayslipById, getPayslipNetPay } from "@/lib/payslip-data";

export default function PayslipDetailsPage() {
  const { payslipId } = useParams();
  const { currency } = usePreferredCurrency();
  const payslip = getPayslipById(payslipId || "");

  if (!payslip) {
    return (
      <div className="p-8 text-center text-muted-foreground">
        Payslip not found. <Link to="/financials/payslips" className="underline">Back to payslips</Link>
      </div>
    );
  }

  const grossPay =
    payslip.earnings.basic +
    payslip.earnings.hra +
    payslip.earnings.specialAllowance +
    payslip.earnings.bonus +
    payslip.earnings.other;
  const totalDeductions =
    payslip.deductions.providentFund +
    payslip.deductions.professionalTax +
    payslip.deductions.taxDeducted +
    payslip.deductions.loanRecovery +
    payslip.deductions.other;
  const netPay = getPayslipNetPay(payslip);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground mb-2">
            <Link to="/financials/payslips" className="underline underline-offset-4">Payslips</Link> / {payslip.id}
          </p>
          <h1 className="text-3xl font-bold tracking-tight">{payslip.id}</h1>
          <p className="text-muted-foreground mt-1">Detailed payroll statement and compliance details.</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge>{payslip.status}</Badge>
          <Button variant="outline"><Mail className="h-4 w-4 mr-2" /> Send Email</Button>
          <Button variant="outline"><Printer className="h-4 w-4 mr-2" /> Print</Button>
          <Button><Download className="h-4 w-4 mr-2" /> Download PDF</Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Employee</CardTitle></CardHeader>
          <CardContent>
            <p className="font-semibold">{payslip.employee.name}</p>
            <p className="text-xs text-muted-foreground">{payslip.employee.employeeCode}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Period</CardTitle></CardHeader>
          <CardContent>
            <p className="font-semibold">{payslip.period}</p>
            <p className="text-xs text-muted-foreground">Payment: {payslip.paymentDate}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Gross Pay</CardTitle></CardHeader>
          <CardContent>
            <p className="font-semibold">{formatCurrency(grossPay, currency)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Net Pay</CardTitle></CardHeader>
          <CardContent>
            <p className="font-semibold">{formatCurrency(netPay, currency)}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Employee & Compliance</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p><span className="text-muted-foreground">Designation:</span> {payslip.employee.designation}</p>
            <p><span className="text-muted-foreground">Department:</span> {payslip.employee.department}</p>
            <p><span className="text-muted-foreground">Work Email:</span> {payslip.employee.workEmail}</p>
            <p><span className="text-muted-foreground">Bank Account:</span> {payslip.employee.bankAccount}</p>
            <p><span className="text-muted-foreground">PAN:</span> {payslip.employee.pan}</p>
            <p><span className="text-muted-foreground">UAN:</span> {payslip.employee.uan}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Attendance Snapshot</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p><span className="text-muted-foreground">Working Days:</span> {payslip.attendance.workingDays}</p>
            <p><span className="text-muted-foreground">Present Days:</span> {payslip.attendance.presentDays}</p>
            <p><span className="text-muted-foreground">Paid Leave Days:</span> {payslip.attendance.paidLeaveDays}</p>
            <p><span className="text-muted-foreground">Loss Of Pay Days:</span> {payslip.attendance.lopDays}</p>
            <p><span className="text-muted-foreground">Overtime Hours:</span> {payslip.attendance.overtimeHours}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Earnings & Deductions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Component</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow><TableCell>Basic</TableCell><TableCell>Earning</TableCell><TableCell className="text-right">{formatCurrency(payslip.earnings.basic, currency)}</TableCell></TableRow>
                <TableRow><TableCell>HRA</TableCell><TableCell>Earning</TableCell><TableCell className="text-right">{formatCurrency(payslip.earnings.hra, currency)}</TableCell></TableRow>
                <TableRow><TableCell>Special Allowance</TableCell><TableCell>Earning</TableCell><TableCell className="text-right">{formatCurrency(payslip.earnings.specialAllowance, currency)}</TableCell></TableRow>
                <TableRow><TableCell>Bonus</TableCell><TableCell>Earning</TableCell><TableCell className="text-right">{formatCurrency(payslip.earnings.bonus, currency)}</TableCell></TableRow>
                <TableRow><TableCell>Other Earnings</TableCell><TableCell>Earning</TableCell><TableCell className="text-right">{formatCurrency(payslip.earnings.other, currency)}</TableCell></TableRow>
                <TableRow><TableCell>Provident Fund</TableCell><TableCell>Deduction</TableCell><TableCell className="text-right">{formatCurrency(payslip.deductions.providentFund, currency)}</TableCell></TableRow>
                <TableRow><TableCell>Professional Tax</TableCell><TableCell>Deduction</TableCell><TableCell className="text-right">{formatCurrency(payslip.deductions.professionalTax, currency)}</TableCell></TableRow>
                <TableRow><TableCell>TDS</TableCell><TableCell>Deduction</TableCell><TableCell className="text-right">{formatCurrency(payslip.deductions.taxDeducted, currency)}</TableCell></TableRow>
                <TableRow><TableCell>Loan Recovery</TableCell><TableCell>Deduction</TableCell><TableCell className="text-right">{formatCurrency(payslip.deductions.loanRecovery, currency)}</TableCell></TableRow>
                <TableRow><TableCell>Other Deductions</TableCell><TableCell>Deduction</TableCell><TableCell className="text-right">{formatCurrency(payslip.deductions.other, currency)}</TableCell></TableRow>
              </TableBody>
            </Table>
          </div>
          <div className="mt-4 text-sm space-y-1">
            <p><span className="text-muted-foreground">Gross Pay:</span> <span className="font-medium">{formatCurrency(grossPay, currency)}</span></p>
            <p><span className="text-muted-foreground">Total Deductions:</span> <span className="font-medium">{formatCurrency(totalDeductions, currency)}</span></p>
            <p><span className="text-muted-foreground">Net Pay:</span> <span className="font-semibold">{formatCurrency(netPay, currency)}</span></p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Payroll Notes</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-sm">
          {payslip.notes.map((note) => (
            <div key={note} className="rounded-md border p-3">{note}</div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
