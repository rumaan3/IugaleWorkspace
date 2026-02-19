import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { PayslipsService } from './payslips.service';

@Controller('payslips')
export class PayslipsController {
  private readonly tenantId = '25124390-489e-487b-936b-1050a0e275f9';
  constructor(private readonly payslipsService: PayslipsService) {}

  @Post()
  create(@Body() data: any) {
    return this.payslipsService.create(data);
  }

  @Get()
  findAll() {
    return this.payslipsService.findAll(this.tenantId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.payslipsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() data: any) {
    return this.payslipsService.update(id, data);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.payslipsService.remove(id);
  }
}
