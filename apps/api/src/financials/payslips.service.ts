import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PayslipsService {
  constructor(private prisma: PrismaService) {}

  async create(data: any) {
    // data: employeeId, month, grossSalary, deductions, netSalary
    // Need employee profile ID.
    // Assuming data.employeeId is valid.
    return this.prisma.payslip.create({
      data: {
        tenantId: '25124390-489e-487b-936b-1050a0e275f9',
        employeeId: data.employeeId,
        month: data.month, // "2023-11"
        basicSalary: parseFloat(data.basic || '0'),
        allowances: 0,
        deductions: parseFloat(data.deductions || '0'),
        netSalary: parseFloat(data.netSalary || '0'),
        status: 'DRAFT',
      },
    });
  }

  async findAll(tenantId: string) {
    return this.prisma.payslip.findMany({
      where: { tenantId },
      include: { employee: { include: { user: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    return this.prisma.payslip.findUnique({ where: { id } });
  }

  async update(id: string, data: any) {
    return this.prisma.payslip.update({ where: { id }, data });
  }

  async remove(id: string) {
    return this.prisma.payslip.delete({ where: { id } });
  }
}
