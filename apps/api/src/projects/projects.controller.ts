import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

@Controller('projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Post()
  create(@Body() createProjectDto: CreateProjectDto, @Request() req) {
    // For now, we'll use a hardcoded tenant ID
    // TODO: Extract from JWT token once auth guards are implemented
    const tenantId = '25124390-489e-487b-936b-1050a0e275f9'; // Iugale HQ tenant from seed
    return this.projectsService.create(createProjectDto, tenantId);
  }

  @Get()
  findAll(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
    @Request() req,
  ) {
    const tenantId = '25124390-489e-487b-936b-1050a0e275f9';
    return this.projectsService.findAll(
      tenantId,
      parseInt(page),
      parseInt(limit),
    );
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req) {
    const tenantId = '25124390-489e-487b-936b-1050a0e275f9';
    return this.projectsService.findOne(id, tenantId);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateProjectDto: UpdateProjectDto,
    @Request() req,
  ) {
    const tenantId = '25124390-489e-487b-936b-1050a0e275f9';
    return this.projectsService.update(id, updateProjectDto, tenantId);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req) {
    const tenantId = '25124390-489e-487b-936b-1050a0e275f9';
    return this.projectsService.remove(id, tenantId);
  }
}
