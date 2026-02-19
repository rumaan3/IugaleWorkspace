import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import { PrismaService } from '../prisma/prisma.service';
import { ClientProfile } from '@prisma/client';

@Injectable()
export class ClientsService {
  constructor(private prisma: PrismaService) {}

  async create(
    createClientDto: CreateClientDto,
    tenantId: string,
  ): Promise<ClientProfile> {
    return this.prisma.clientProfile.create({
      data: {
        ...createClientDto,
        tenantId,
      },
    });
  }

  // Adding pagination for frontend consistency, though currently basic
  async findAll(tenantId: string): Promise<ClientProfile[]> {
    return this.prisma.clientProfile.findMany({
      where: {
        tenantId,
      },
      include: {
        _count: {
          select: { projects: true },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string, tenantId: string): Promise<ClientProfile> {
    const client = await this.prisma.clientProfile.findFirst({
      where: {
        id,
        tenantId,
      },
      include: {
        projects: true,
      },
    });

    if (!client) {
      throw new NotFoundException(`Client with ID ${id} not found`);
    }

    return client;
  }

  async update(
    id: string,
    updateClientDto: UpdateClientDto,
    tenantId: string,
  ): Promise<ClientProfile> {
    // Verify existence first
    await this.findOne(id, tenantId);

    return this.prisma.clientProfile.update({
      where: { id },
      data: updateClientDto,
    });
  }

  async remove(id: string, tenantId: string): Promise<void> {
    // Verify existence first
    await this.findOne(id, tenantId);

    await this.prisma.clientProfile.delete({
      where: { id },
    });
  }
}
