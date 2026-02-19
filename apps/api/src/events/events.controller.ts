import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { EventsService } from './events.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { PrismaService } from '../prisma/prisma.service';

@Controller('events')
export class EventsController {
  private readonly tenantId = '25124390-489e-487b-936b-1050a0e275f9';

  constructor(
    private readonly eventsService: EventsService,
    private readonly prisma: PrismaService,
  ) {}

  @Post()
  async create(@Body() createEventDto: CreateEventDto) {
    // Temporarily fetch admin user to act as organizer
    const user = await this.prisma.user.findFirst({
      where: { email: 'admin@iugale.com' },
    });
    if (!user) throw new Error('Admin user not found for event creation');

    return this.eventsService.create(createEventDto, this.tenantId, user.id);
  }

  @Get()
  findAll() {
    return this.eventsService.findAll(this.tenantId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.eventsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateEventDto: UpdateEventDto) {
    return this.eventsService.update(id, updateEventDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.eventsService.remove(id);
  }
}
