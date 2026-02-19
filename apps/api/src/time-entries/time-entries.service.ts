import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TimeEntriesService {
  constructor(private prisma: PrismaService) {}

  async create(data: any, userId?: string | null) {
    const user = userId
      ? await this.prisma.user.findUnique({ where: { id: userId } })
      : await this.prisma.user.findFirst();
    if (!user) throw new Error('No user found');

    return this.prisma.timeEntry.create({
      data: {
        userId: user.id, // Hardcoded
        taskId: data.taskId || null,
        startTime: new Date(data.date), // Simplified
        duration: parseFloat(data.hours) * 3600, // hours to seconds?
        description: data.description || '',
        isBillable: true,
      },
    });
  }

  async findAll(tenantId: string) {
    // TimeEntry has no tenantId directly. It links to User -> TenantUser -> Tenant.
    return this.prisma.timeEntry.findMany({
      where: {
        user: {
          tenantUsers: { some: { tenantId } },
        },
      },
      include: {
        task: { include: { project: true } },
        user: true,
      },
      orderBy: { startTime: 'desc' },
    });
  }

  async findOne(id: string) {
    return this.prisma.timeEntry.findUnique({ where: { id } });
  }
}
