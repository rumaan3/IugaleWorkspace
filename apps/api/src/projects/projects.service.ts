import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { Project } from '@prisma/client';

@Injectable()
export class ProjectsService {
  constructor(private prisma: PrismaService) {}

  async create(
    createProjectDto: CreateProjectDto,
    tenantId: string,
  ): Promise<Project> {
    return this.prisma.project.create({
      data: {
        ...createProjectDto,
        tenantId,
        startDate: createProjectDto.startDate
          ? new Date(createProjectDto.startDate)
          : undefined,
        dueDate: createProjectDto.dueDate
          ? new Date(createProjectDto.dueDate)
          : undefined,
      },
      include: {
        client: true,
        tasks: {
          take: 5,
        },
      },
    });
  }

  async findAll(
    tenantId: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<{ data: any[]; total: number }> {
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.project.findMany({
        where: { tenantId },
        skip,
        take: limit,
        include: {
          client: true,
          tasks: {
            select: {
              id: true,
              title: true,
              status: true,
            },
            take: 5,
          },
          _count: {
            select: {
              tasks: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.project.count({ where: { tenantId } }),
    ]);

    const projectIds = data.map((project) => project.id);
    const taskAssignments = projectIds.length
      ? await this.prisma.task.findMany({
          where: {
            projectId: { in: projectIds },
            assigneeId: { not: null },
          },
          select: {
            projectId: true,
            assigneeId: true,
          },
        })
      : [];

    const memberSetByProject = new Map<string, Set<string>>();
    for (const assignment of taskAssignments) {
      if (!assignment.assigneeId) continue;
      if (!memberSetByProject.has(assignment.projectId)) {
        memberSetByProject.set(assignment.projectId, new Set<string>());
      }
      memberSetByProject.get(assignment.projectId)?.add(assignment.assigneeId);
    }

    const dataWithMembers = data.map((project) => ({
      ...project,
      _count: {
        ...project._count,
        projectMembers: memberSetByProject.get(project.id)?.size || 0,
      },
    }));

    return { data: dataWithMembers, total };
  }

  async findOne(id: string, tenantId: string): Promise<Project> {
    const project = await this.prisma.project.findFirst({
      where: { id, tenantId },
      include: {
        client: true,
        tasks: {
          include: {
            assignee: {
              select: {
                id: true,
                name: true,
                email: true,
                avatarUrl: true,
              },
            },
          },
        },
      },
    });

    if (!project) {
      throw new NotFoundException(`Project with ID ${id} not found`);
    }

    return project;
  }

  async update(
    id: string,
    updateProjectDto: UpdateProjectDto,
    tenantId: string,
  ): Promise<Project> {
    // Verify project exists and belongs to tenant
    await this.findOne(id, tenantId);

    return this.prisma.project.update({
      where: { id },
      data: {
        ...updateProjectDto,
        startDate: updateProjectDto.startDate
          ? new Date(updateProjectDto.startDate)
          : undefined,
        dueDate: updateProjectDto.dueDate
          ? new Date(updateProjectDto.dueDate)
          : undefined,
      },
      include: {
        client: true,
        _count: {
          select: {
            tasks: true,
          },
        },
      },
    });
  }

  async remove(id: string, tenantId: string): Promise<void> {
    // Verify project exists and belongs to tenant
    await this.findOne(id, tenantId);

    await this.prisma.project.delete({
      where: { id },
    });
  }
}
