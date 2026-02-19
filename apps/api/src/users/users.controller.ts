import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { UsersService } from './users.service';
import { UpdateUserMemberDto } from './dto/update-user-member.dto';
import { CreateUserMemberDto } from './dto/create-user-member.dto';

@Controller('users')
export class UsersController {
  // Hardcoded for now, matches seed data. Will extract from JWT guard later.
  private readonly tenantId = '25124390-489e-487b-936b-1050a0e275f9';

  constructor(private readonly usersService: UsersService) {}

  @Get()
  findAll() {
    return this.usersService.findAllByTenant(this.tenantId);
  }

  @Post()
  createMember(@Body() createDto: CreateUserMemberDto) {
    return this.usersService.createTenantMember(this.tenantId, createDto);
  }

  @Patch(':memberId')
  updateMember(
    @Param('memberId') memberId: string,
    @Body() updateDto: UpdateUserMemberDto,
  ) {
    return this.usersService.updateTenantMember(
      this.tenantId,
      memberId,
      updateDto,
    );
  }
}
