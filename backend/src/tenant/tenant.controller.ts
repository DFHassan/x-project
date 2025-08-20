import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { TenantService } from './tenant.service';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { UpdateTenantDto } from './dto/update-tenant.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TenantGuard } from '../common/guards/tenant.guard';
import { CurrentUser, CurrentTenant } from '../common/decorators/tenant.decorator';
import { User } from '../entities/user.entity';
import { Tenant } from '../entities/tenant.entity';

@Controller('tenants')
@UseGuards(JwtAuthGuard)
export class TenantController {
  constructor(private readonly tenantService: TenantService) {}

  @Post()
  create(@Body() createTenantDto: CreateTenantDto) {
    return this.tenantService.create(createTenantDto);
  }

  @Get()
  findAll() {
    return this.tenantService.findAll();
  }

  @Get(':id')
  @UseGuards(TenantGuard)
  findOne(@Param('id') id: string) {
    return this.tenantService.findOne(id);
  }

  @Get('subdomain/:subdomain')
  findBySubdomain(@Param('subdomain') subdomain: string) {
    return this.tenantService.findBySubdomain(subdomain);
  }

  @Patch(':id')
  @UseGuards(TenantGuard)
  update(
    @Param('id') id: string,
    @Body() updateTenantDto: UpdateTenantDto,
    @CurrentUser() user: User,
  ) {
    return this.tenantService.update(id, updateTenantDto, user);
  }

  @Delete(':id')
  @UseGuards(TenantGuard)
  remove(@Param('id') id: string, @CurrentUser() user: User) {
    return this.tenantService.remove(id, user);
  }

  @Get(':id/users')
  @UseGuards(TenantGuard)
  getTenantUsers(@Param('id') id: string, @CurrentUser() user: User) {
    return this.tenantService.getTenantUsers(id, user);
  }

  @Patch(':id/settings')
  @UseGuards(TenantGuard)
  updateSettings(
    @Param('id') id: string,
    @Body() settings: any,
    @CurrentUser() user: User,
  ) {
    return this.tenantService.updateTenantSettings(id, settings, user);
  }

  @Patch(':id/saml')
  @UseGuards(TenantGuard)
  updateSamlConfig(
    @Param('id') id: string,
    @Body() samlConfig: any,
    @CurrentUser() user: User,
  ) {
    return this.tenantService.updateSamlConfig(id, samlConfig, user);
  }
}