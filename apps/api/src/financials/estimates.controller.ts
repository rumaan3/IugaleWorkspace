import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { EstimatesService } from './estimates.service';

@Controller('estimates')
export class EstimatesController {
  private readonly tenantId = '25124390-489e-487b-936b-1050a0e275f9';
  constructor(private readonly estimatesService: EstimatesService) {}

  @Post()
  create(@Body() data: any) {
    return this.estimatesService.create(data);
  }

  @Get()
  findAll() {
    return this.estimatesService.findAll(this.tenantId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.estimatesService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() data: any) {
    return this.estimatesService.update(id, data);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.estimatesService.remove(id);
  }
}
