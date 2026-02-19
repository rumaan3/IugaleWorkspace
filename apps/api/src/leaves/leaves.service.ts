import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateLeaveDto } from './dto/create-leave.dto';

@Injectable()
export class LeavesService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateLeaveDto, userId?: string | null) {
    const employee = userId
      ? await this.prisma.employeeProfile.upsert({
          where: { userId },
          create: {
            userId,
            skills: [],
          },
          update: {},
        })
      : await this.prisma.employeeProfile.findFirst();
    if (!employee) throw new Error('No employee profile found');

    const fromDate = new Date(data.startDate);
    const toDate = new Date(data.endDate);
    const rawDays =
      Math.floor((toDate.getTime() - fromDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    const daysCount = Math.max(rawDays, 1);

    return this.prisma.leaveRequest.create({
      data: {
        employeeId: employee.id,
        type: data.type as any, // Enum
        fromDate,
        toDate,
        daysCount,
        reason: data.reason || 'No reason provided',
        status: 'PENDING',
      },
    });
  }

  async findAll(tenantId: string) {
    return this.prisma.leaveRequest.findMany({
      where: {
        employee: {
          user: {
            tenantUsers: {
              some: {
                tenantId,
              },
            },
          },
        },
      },
      include: {
        employee: {
          include: {
            user: true,
          },
        },
      },
    });
  }

  async findOne(id: string) {
    return this.prisma.leaveRequest.findUnique({ where: { id } });
  }

  async update(id: string, data: any) {
    return this.prisma.leaveRequest.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    return this.prisma.leaveRequest.delete({ where: { id } });
  }
}
