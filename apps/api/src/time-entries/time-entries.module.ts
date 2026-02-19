import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TimeEntriesController } from './time-entries.controller';
import { TimeEntriesService } from './time-entries.service';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'super-secret-key-change-this-in-prod',
    }),
  ],
  controllers: [TimeEntriesController],
  providers: [TimeEntriesService, PrismaService],
})
export class TimeEntriesModule {}
