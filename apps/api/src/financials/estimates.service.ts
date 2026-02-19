import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class EstimatesService {
  constructor(private prisma: PrismaService) {}

  async create(data: any) {
    return this.prisma.estimate.create({
      data: {
        tenantId: '25124390-489e-487b-936b-1050a0e275f9',
        clientId: data.clientId || null,
        issueDate: new Date(data.date), // Frontend sends 'date'
        items: [], // Frontend doesn't send items yet?
        totalAmount: parseFloat(data.amount || '0'),
        status: 'DRAFT',
      },
    });
  }

  async findAll(tenantId: string) {
    return this.prisma.estimate.findMany({
      where: { tenantId },
      include: { client: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    return this.prisma.estimate.findUnique({ where: { id } });
  }

  async update(id: string, data: any) {
    return this.prisma.estimate.update({ where: { id }, data });
  }

  async remove(id: string) {
    return this.prisma.estimate.delete({ where: { id } });
  }
}
