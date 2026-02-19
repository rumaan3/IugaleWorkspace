import { Module } from '@nestjs/common';
import { NoticeBoardController } from './notice-board.controller';
import { NoticeBoardService } from './notice-board.service';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [NoticeBoardController],
  providers: [NoticeBoardService, PrismaService],
})
export class NoticeBoardModule {}
