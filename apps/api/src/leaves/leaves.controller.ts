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
import { LeavesService } from './leaves.service';
import { CreateLeaveDto } from './dto/create-leave.dto';

interface JwtPayload {
  sub?: string;
}

@Controller('leaves')
export class LeavesController {
  // Hardcoded tenant
  private readonly tenantId = '25124390-489e-487b-936b-1050a0e275f9';

  constructor(
    private readonly leavesService: LeavesService,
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
  create(@Body() createLeaveDto: CreateLeaveDto, @Headers('authorization') authHeader?: string) {
    const userId = this.getUserIdFromAuthHeader(authHeader);
    return this.leavesService.create(createLeaveDto, userId);
  }

  @Get()
  findAll() {
    return this.leavesService.findAll(this.tenantId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.leavesService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateLeaveDto: any) {
    return this.leavesService.update(id, updateLeaveDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.leavesService.remove(id);
  }
}
