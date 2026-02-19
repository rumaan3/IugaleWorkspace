import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';

@Injectable()
export class EventsService {
  constructor(private prisma: PrismaService) {}

  async create(
    createEventDto: CreateEventDto,
    tenantId: string,
    userId: string,
  ) {
    // Basic validation or mapping if needed
    return this.prisma.event.create({
      data: {
        ...createEventDto,
        tenantId,
        organizerId: userId,
      } as any, // Bypass strict type check for now until DTO aligns perfectly
    });
  }

  async findAll(tenantId: string) {
    return this.prisma.event.findMany({
      where: {
        tenantId,
      },
      include: {
        organizer: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
          },
        },
      },
      orderBy: {
        startTime: 'asc',
      },
    });
  }

  async findOne(id: string) {
    return this.prisma.event.findUnique({
      where: { id },
      include: {
        organizer: true,
      },
    });
  }

  async update(id: string, updateEventDto: UpdateEventDto) {
    return this.prisma.event.update({
      where: { id },
      data: updateEventDto,
    });
  }

  async remove(id: string) {
    return this.prisma.event.delete({
      where: { id },
    });
  }
}
