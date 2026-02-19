import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { NoticeBoardService } from './notice-board.service';
import { CreateNoticeDto } from './dto/create-notice.dto';
import { UpdateNoticeDto } from './dto/update-notice.dto';

@Controller('notice-board')
export class NoticeBoardController {
  private readonly tenantId = '25124390-489e-487b-936b-1050a0e275f9';
  constructor(private readonly service: NoticeBoardService) {}

  @Post()
  create(@Body() data: CreateNoticeDto) {
    return this.service.create(this.tenantId, data);
  }

  @Get()
  findAll() {
    return this.service.findAll(this.tenantId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(this.tenantId, id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() data: UpdateNoticeDto) {
    return this.service.update(this.tenantId, id, data);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(this.tenantId, id);
  }
}
