import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { ClientsService } from './clients.service';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';

@Controller('clients')
export class ClientsController {
  // Hardcoded for now, matches seed data. Will extract from JWT guard later.
  private readonly tenantId = '25124390-489e-487b-936b-1050a0e275f9';

  constructor(private readonly clientsService: ClientsService) {}

  @Post()
  create(@Body() createClientDto: CreateClientDto) {
    return this.clientsService.create(createClientDto, this.tenantId);
  }

  @Get()
  findAll() {
    return this.clientsService.findAll(this.tenantId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.clientsService.findOne(id, this.tenantId);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateClientDto: UpdateClientDto) {
    return this.clientsService.update(id, updateClientDto, this.tenantId);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.clientsService.remove(id, this.tenantId);
  }
}
