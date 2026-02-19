import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateNoticeDto } from './dto/create-notice.dto';
import { UpdateNoticeDto } from './dto/update-notice.dto';

@Injectable()
export class NoticeBoardService {
  constructor(private prisma: PrismaService) {}

  async create(tenantId: string, data: CreateNoticeDto) {
    const author = await this.prisma.user.findFirst({
      where: {
        tenantUsers: {
          some: { tenantId },
        },
      },
    });
    if (!author) throw new Error('No user found');

    return this.prisma.notice.create({
      data: {
        tenantId,
        title: data.title,
        content: data.content,
        type: data.type || 'ANNOUNCEMENT',
        authorId: author.id,
      },
      include: {
        author: true,
      },
    });
  }

  async findAll(tenantId: string) {
    return this.prisma.notice.findMany({
      where: { tenantId },
      include: { author: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    const notice = await this.prisma.notice.findFirst({
      where: { tenantId, id },
      include: { author: true },
    });

    if (!notice) {
      throw new NotFoundException('Notice not found');
    }
    return notice;
  }

  async update(tenantId: string, id: string, data: UpdateNoticeDto) {
    await this.findOne(tenantId, id);
    return this.prisma.notice.update({
      where: { id },
      data,
      include: { author: true },
    });
  }

  async remove(tenantId: string, id: string) {
    await this.findOne(tenantId, id);
    await this.prisma.notice.delete({ where: { id } });
    return { success: true };
  }
}
