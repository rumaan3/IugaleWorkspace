import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Headers,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { TimeEntriesService } from './time-entries.service';

interface JwtPayload {
  sub?: string;
}

@Controller('time-entries')
export class TimeEntriesController {
  private readonly tenantId = '25124390-489e-487b-936b-1050a0e275f9';
  constructor(
    private readonly service: TimeEntriesService,
    private readonly jwtService: JwtService,
  ) {}

  private getUserIdFromAuthHeader(authHeader?: string): string | null {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }
    try {
      const payload = this.jwtService.verify<JwtPayload>(
        authHeader.slice('Bearer '.length),
        {
          secret: process.env.JWT_SECRET || 'super-secret-key-change-this-in-prod',
        },
      );
      return payload?.sub || null;
    } catch {
      return null;
    }
  }

  @Post()
  create(@Body() data: any, @Headers('authorization') authHeader?: string) {
    const userId = this.getUserIdFromAuthHeader(authHeader);
    return this.service.create(data, userId);
  }

  @Get()
  findAll() {
    return this.service.findAll(this.tenantId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }
}
