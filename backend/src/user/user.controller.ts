import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TenantGuard } from '../common/guards/tenant.guard';
import { CurrentUser, CurrentTenant } from '../common/decorators/tenant.decorator';
import { User } from '../entities/user.entity';
import { Tenant } from '../entities/tenant.entity';

@Controller('users')
@UseGuards(JwtAuthGuard, TenantGuard)
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  create(
    @Body() createUserDto: CreateUserDto,
    @CurrentTenant() tenant: Tenant,
    @CurrentUser() user: User,
  ) {
    return this.userService.create(createUserDto, tenant.id, user);
  }

  @Get()
  findAll(@CurrentTenant() tenant: Tenant, @CurrentUser() user: User) {
    return this.userService.findAll(tenant.id, user);
  }

  @Get('stats')
  getUserStats(@CurrentTenant() tenant: Tenant, @CurrentUser() user: User) {
    return this.userService.getUserStats(tenant.id, user);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: User) {
    return this.userService.findOne(id, user);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
    @CurrentUser() user: User,
  ) {
    return this.userService.update(id, updateUserDto, user);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser() user: User) {
    return this.userService.remove(id, user);
  }

  @Post(':id/change-password')
  changePassword(
    @Param('id') id: string,
    @Body() changePasswordDto: ChangePasswordDto,
    @CurrentUser() user: User,
  ) {
    return this.userService.changePassword(id, changePasswordDto, user);
  }
}