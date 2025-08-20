import { Injectable, NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tenant } from '../entities/tenant.entity';
import { User, UserRole } from '../entities/user.entity';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { UpdateTenantDto } from './dto/update-tenant.dto';

@Injectable()
export class TenantService {
  constructor(
    @InjectRepository(Tenant)
    private tenantRepository: Repository<Tenant>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async create(createTenantDto: CreateTenantDto): Promise<Tenant> {
    // Check if subdomain already exists
    const existingTenant = await this.tenantRepository.findOne({
      where: { subdomain: createTenantDto.subdomain },
    });

    if (existingTenant) {
      throw new ConflictException('Subdomain already exists');
    }

    const defaultSettings = {
      allowUserRegistration: true,
      maxUsers: 100,
      features: ['chat', 'basic-analytics'],
    };

    const tenant = this.tenantRepository.create({
      name: createTenantDto.name,
      subdomain: createTenantDto.subdomain,
      settings: JSON.stringify({ ...defaultSettings, ...createTenantDto.settings }),
      samlConfig: createTenantDto.samlConfig ? JSON.stringify(createTenantDto.samlConfig) : undefined,
    });

    return this.tenantRepository.save(tenant);
  }

  async findAll(): Promise<Tenant[]> {
    return this.tenantRepository.find({
      where: { isActive: true },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Tenant> {
    const tenant = await this.tenantRepository.findOne({
      where: { id, isActive: true },
    });

    if (!tenant) {
      throw new NotFoundException('Tenant not found');
    }

    return tenant;
  }

  async findBySubdomain(subdomain: string): Promise<Tenant> {
    const tenant = await this.tenantRepository.findOne({
      where: { subdomain, isActive: true },
    });

    if (!tenant) {
      throw new NotFoundException('Tenant not found');
    }

    return tenant;
  }

  async update(id: string, updateTenantDto: UpdateTenantDto, currentUser: User): Promise<Tenant> {
    const tenant = await this.findOne(id);

    // Check if user has permission to update this tenant
    if (currentUser.tenantId !== tenant.id || currentUser.role !== UserRole.ADMIN) {
      throw new ForbiddenException('Insufficient permissions to update this tenant');
    }

    // If subdomain is being updated, check for conflicts
    if (updateTenantDto.subdomain && updateTenantDto.subdomain !== tenant.subdomain) {
      const existingTenant = await this.tenantRepository.findOne({
        where: { subdomain: updateTenantDto.subdomain },
      });

      if (existingTenant) {
        throw new ConflictException('Subdomain already exists');
      }
    }

    Object.assign(tenant, updateTenantDto);
    return this.tenantRepository.save(tenant);
  }

  async remove(id: string, currentUser: User): Promise<void> {
    const tenant = await this.findOne(id);

    // Check if user has permission to delete this tenant
    if (currentUser.tenantId !== tenant.id || currentUser.role !== UserRole.ADMIN) {
      throw new ForbiddenException('Insufficient permissions to delete this tenant');
    }

    // Soft delete by setting isActive to false
    await this.tenantRepository.update(id, { isActive: false });
  }

  async getTenantUsers(tenantId: string, currentUser: User): Promise<User[]> {
    // Check if user has permission to view tenant users
    if (currentUser.tenantId !== tenantId || currentUser.role !== UserRole.ADMIN) {
      throw new ForbiddenException('Insufficient permissions to view tenant users');
    }

    return this.userRepository.find({
      where: { tenantId, isActive: true },
      select: ['id', 'email', 'firstName', 'lastName', 'role', 'createdAt', 'lastLoginAt'],
      order: { createdAt: 'DESC' },
    });
  }

  async updateTenantSettings(tenantId: string, settings: any, currentUser: User): Promise<Tenant> {
    const tenant = await this.findOne(tenantId);

    // Check if user has permission to update tenant settings
    if (currentUser.tenantId !== tenant.id || currentUser.role !== UserRole.ADMIN) {
      throw new ForbiddenException('Insufficient permissions to update tenant settings');
    }

    // Parse existing settings and merge with new ones
    const existingSettings = tenant.settings ? JSON.parse(tenant.settings) : {};
    const updatedSettings = { ...existingSettings, ...settings };
    tenant.settings = JSON.stringify(updatedSettings);
    
    return this.tenantRepository.save(tenant);
  }

  async updateSamlConfig(tenantId: string, samlConfig: any, currentUser: User): Promise<Tenant> {
    const tenant = await this.findOne(tenantId);

    // Check if user has permission to update SAML config
    if (currentUser.tenantId !== tenant.id || currentUser.role !== UserRole.ADMIN) {
      throw new ForbiddenException('Insufficient permissions to update SAML configuration');
    }

    // Parse existing SAML config and merge with new ones
    const existingSamlConfig = tenant.samlConfig ? JSON.parse(tenant.samlConfig) : {};
    const updatedSamlConfig = { ...existingSamlConfig, ...samlConfig };
    tenant.samlConfig = JSON.stringify(updatedSamlConfig);
    
    return this.tenantRepository.save(tenant);
  }
}