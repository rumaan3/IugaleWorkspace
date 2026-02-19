import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Injectable()
export class TasksService {
  constructor(private prisma: PrismaService) {}

  async create(createTaskDto: CreateTaskDto, tenantId: string) {
    return this.prisma.task.create({
      data: {
        ...createTaskDto,
        tenantId,
      } as any,
    });
  }

  async findAll(tenantId: string) {
    return this.prisma.task.findMany({
      where: {
        project: {
          tenantId,
        },
      },
      include: {
        assignee: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
          },
        },
        project: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    return this.prisma.task.findUnique({
      where: { id },
      include: {
        project: {
          select: {
            id: true,
            name: true,
            client: {
              select: {
                id: true,
                companyName: true,
              },
            },
          },
        },
      },
    });
  }

  async update(id: string, updateTaskDto: UpdateTaskDto) {
    return this.prisma.task.update({
      where: { id },
      data: updateTaskDto,
    });
  }

  async remove(id: string, tenantId: string, userId: string) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      select: { id: true, tenantId: true },
    });

    if (!task || task.tenantId !== tenantId) {
      throw new NotFoundException('Task not found');
    }

    const membership = await this.prisma.tenantUser.findUnique({
      where: {
        tenantId_userId: {
          tenantId,
          userId,
        },
      },
      select: {
        role: true,
      },
    });

    if (!membership) {
      throw new ForbiddenException('You are not part of this tenant');
    }

    if (membership.role !== 'SUPER_ADMIN' && membership.role !== 'MANAGER') {
      throw new ForbiddenException(
        'Only Super Admin or Manager can delete tasks',
      );
    }

    return this.prisma.task.delete({ where: { id } });
  }
}
