import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { User, Prisma } from '@prisma/client';
import * as argon2 from 'argon2';
import { UpdateUserMemberDto } from './dto/update-user-member.dto';
import { CreateUserMemberDto } from './dto/create-user-member.dto';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findOne(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  async findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { id },
    });
  }

  async create(data: Prisma.UserCreateInput): Promise<User> {
    const hashedPassword = await argon2.hash(data.passwordHash);
    return this.prisma.user.create({
      data: {
        ...data,
        passwordHash: hashedPassword,
      },
    });
  }

  async update(id: string, data: Prisma.UserUpdateInput): Promise<User> {
    if (data.passwordHash) {
      data.passwordHash = await argon2.hash(data.passwordHash as string);
    }
    return this.prisma.user.update({
      where: { id },
      data,
    });
  }

  async findAllByTenant(tenantId: string) {
    return this.prisma.tenantUser.findMany({
      where: { tenantId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatarUrl: true,
            employeeProfile: true, // Include HR details
          },
        },
      },
      orderBy: {
        joinedAt: 'desc',
      },
    });
  }

  async createTenantMember(tenantId: string, createDto: CreateUserMemberDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: createDto.email },
      select: { id: true },
    });

    if (existingUser) {
      const existingMembership = await this.prisma.tenantUser.findUnique({
        where: {
          tenantId_userId: {
            tenantId,
            userId: existingUser.id,
          },
        },
        select: { id: true },
      });

      if (existingMembership) {
        throw new ConflictException('User already exists in this tenant');
      }
    }

    const {
      password,
      role,
      status,
      joinedAt,
      department,
      designation,
      skills,
      clBalance,
      elBalance,
      ...userFields
    } = createDto;

    const createdMember = await this.prisma.$transaction(async (tx) => {
      const user =
        existingUser?.id
          ? await tx.user.update({
              where: { id: existingUser.id },
              data: {
                ...(userFields.name ? { name: userFields.name } : {}),
                ...(userFields.avatarUrl ? { avatarUrl: userFields.avatarUrl } : {}),
              },
            })
          : await tx.user.create({
              data: {
                email: createDto.email,
                name: createDto.name,
                avatarUrl: createDto.avatarUrl,
                passwordHash: await argon2.hash(password || 'password123'),
              },
            });

      const member = await tx.tenantUser.create({
        data: {
          tenantId,
          userId: user.id,
          role: role || 'EMPLOYEE',
          status: status || 'INVITED',
          ...(joinedAt ? { joinedAt: new Date(joinedAt) } : {}),
        },
      });

      const hasProfileData =
        department !== undefined ||
        designation !== undefined ||
        skills !== undefined ||
        clBalance !== undefined ||
        elBalance !== undefined;

      if (hasProfileData) {
        await tx.employeeProfile.upsert({
          where: { userId: user.id },
          create: {
            userId: user.id,
            ...(department !== undefined ? { department } : {}),
            ...(designation !== undefined ? { designation } : {}),
            ...(skills !== undefined ? { skills } : { skills: [] }),
            ...(clBalance !== undefined ? { clBalance } : {}),
            ...(elBalance !== undefined ? { elBalance } : {}),
          },
          update: {
            ...(department !== undefined ? { department } : {}),
            ...(designation !== undefined ? { designation } : {}),
            ...(skills !== undefined ? { skills } : {}),
            ...(clBalance !== undefined ? { clBalance } : {}),
            ...(elBalance !== undefined ? { elBalance } : {}),
          },
        });
      }

      return member;
    });

    return this.prisma.tenantUser.findUnique({
      where: { id: createdMember.id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatarUrl: true,
            employeeProfile: true,
          },
        },
      },
    });
  }

  async updateTenantMember(
    tenantId: string,
    memberId: string,
    updateDto: UpdateUserMemberDto,
  ) {
    const member = await this.prisma.tenantUser.findFirst({
      where: {
        id: memberId,
        tenantId,
      },
      include: {
        user: true,
      },
    });

    if (!member) {
      throw new NotFoundException('Team member not found');
    }

    const {
      role,
      status,
      joinedAt,
      department,
      designation,
      skills,
      clBalance,
      elBalance,
      ...userFields
    } = updateDto;

    const hasTenantUpdate =
      role !== undefined || status !== undefined || joinedAt !== undefined;
    const hasUserUpdate = Object.values(userFields).some(
      (value) => value !== undefined,
    );
    const hasProfileUpdate =
      department !== undefined ||
      designation !== undefined ||
      skills !== undefined ||
      clBalance !== undefined ||
      elBalance !== undefined;

    await this.prisma.$transaction(async (tx) => {
      if (hasTenantUpdate) {
        await tx.tenantUser.update({
          where: { id: memberId },
          data: {
            ...(role !== undefined ? { role } : {}),
            ...(status !== undefined ? { status } : {}),
            ...(joinedAt !== undefined ? { joinedAt: new Date(joinedAt) } : {}),
          },
        });
      }

      if (hasUserUpdate) {
        await tx.user.update({
          where: { id: member.userId },
          data: {
            ...(userFields.name !== undefined ? { name: userFields.name } : {}),
            ...(userFields.email !== undefined
              ? { email: userFields.email }
              : {}),
            ...(userFields.avatarUrl !== undefined
              ? { avatarUrl: userFields.avatarUrl }
              : {}),
          },
        });
      }

      if (hasProfileUpdate) {
        await tx.employeeProfile.upsert({
          where: { userId: member.userId },
          create: {
            userId: member.userId,
            ...(department !== undefined ? { department } : {}),
            ...(designation !== undefined ? { designation } : {}),
            ...(skills !== undefined ? { skills } : { skills: [] }),
            ...(clBalance !== undefined ? { clBalance } : {}),
            ...(elBalance !== undefined ? { elBalance } : {}),
          },
          update: {
            ...(department !== undefined ? { department } : {}),
            ...(designation !== undefined ? { designation } : {}),
            ...(skills !== undefined ? { skills } : {}),
            ...(clBalance !== undefined ? { clBalance } : {}),
            ...(elBalance !== undefined ? { elBalance } : {}),
          },
        });
      }
    });

    return this.prisma.tenantUser.findUnique({
      where: { id: memberId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatarUrl: true,
            employeeProfile: true,
          },
        },
      },
    });
  }
}
