import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { LeavesService } from './leaves.service';
import { LeavesController } from './leaves.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'super-secret-key-change-this-in-prod',
    }),
  ],
  controllers: [LeavesController],
  providers: [LeavesService, PrismaService],
})
export class LeavesModule {}
