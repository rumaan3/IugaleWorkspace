import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { GroupsService } from './groups.service';
import { CreateGroupDto } from './dto/create-group.dto';
import { UpdateGroupDto } from './dto/update-group.dto';

@Controller('groups')
export class GroupsController {
  private readonly tenantId = '25124390-489e-487b-936b-1050a0e275f9';
  constructor(private readonly service: GroupsService) {}

  @Post()
  create(@Body() data: CreateGroupDto) {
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
  update(@Param('id') id: string, @Body() data: UpdateGroupDto) {
    return this.service.update(this.tenantId, id, data);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(this.tenantId, id);
  }
}
