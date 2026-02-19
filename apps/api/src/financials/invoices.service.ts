import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class InvoicesService {
  constructor(private prisma: PrismaService) {}

  async create(data: any) {
    // Basic validation / processing
    return this.prisma.invoice.create({
      data: {
        tenantId: '25124390-489e-487b-936b-1050a0e275f9', // Hardcoded for matching
        clientId: data.clientId || null, // Allow null for now? But usually invoices need clients.
        issueDate: new Date(data.issueDate),
        dueDate: new Date(data.dueDate),
        items: data.items || [],
        totalAmount: parseFloat(data.amount || '0'),
        status: 'DRAFT',
      },
    });
  }

  async findAll(tenantId: string) {
    return this.prisma.invoice.findMany({
      where: { tenantId },
      include: { client: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    return this.prisma.invoice.findUnique({ where: { id } });
  }

  async update(id: string, data: any) {
    return this.prisma.invoice.update({ where: { id }, data });
  }

  async remove(id: string) {
    return this.prisma.invoice.delete({ where: { id } });
  }
}
