import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateGroupDto } from './dto/create-group.dto';
import { UpdateGroupDto } from './dto/update-group.dto';

@Injectable()
export class GroupsService {
  constructor(private prisma: PrismaService) {}

  async create(tenantId: string, data: CreateGroupDto) {
    const memberIds = (data.memberIds || []).filter(Boolean);
    return this.prisma.group.create({
      data: {
        tenantId,
        name: data.name,
        description: data.description,
        ...(memberIds.length > 0
          ? {
              members: {
                create: memberIds.map((userId) => ({ userId })),
              },
            }
          : {}),
      },
      include: {
        members: {
          include: { user: true },
        },
      },
    });
  }

  async findAll(tenantId: string) {
    return this.prisma.group.findMany({
      where: { tenantId },
      include: { members: { include: { user: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    const group = await this.prisma.group.findFirst({
      where: { id, tenantId },
      include: {
        members: {
          include: { user: true },
        },
      },
    });
    if (!group) {
      throw new NotFoundException('Group not found');
    }
    return group;
  }

  async update(tenantId: string, id: string, data: UpdateGroupDto) {
    await this.findOne(tenantId, id);

    const { memberIds, ...groupData } = data;

    return this.prisma.$transaction(async (tx) => {
      if (memberIds) {
        await tx.groupMember.deleteMany({ where: { groupId: id } });
        if (memberIds.length > 0) {
          await tx.groupMember.createMany({
            data: memberIds.map((userId) => ({ groupId: id, userId })),
            skipDuplicates: true,
          });
        }
      }

      await tx.group.update({
        where: { id },
        data: groupData,
      });

      return tx.group.findUniqueOrThrow({
        where: { id },
        include: {
          members: {
            include: { user: true },
          },
        },
      });
    });
  }

  async remove(tenantId: string, id: string) {
    await this.findOne(tenantId, id);
    await this.prisma.group.delete({ where: { id } });
    return { success: true };
  }
}
