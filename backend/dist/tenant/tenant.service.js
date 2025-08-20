"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TenantService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const tenant_entity_1 = require("../entities/tenant.entity");
const user_entity_1 = require("../entities/user.entity");
let TenantService = class TenantService {
    tenantRepository;
    userRepository;
    constructor(tenantRepository, userRepository) {
        this.tenantRepository = tenantRepository;
        this.userRepository = userRepository;
    }
    async create(createTenantDto) {
        const existingTenant = await this.tenantRepository.findOne({
            where: { subdomain: createTenantDto.subdomain },
        });
        if (existingTenant) {
            throw new common_1.ConflictException('Subdomain already exists');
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
    async findAll() {
        return this.tenantRepository.find({
            where: { isActive: true },
            order: { createdAt: 'DESC' },
        });
    }
    async findOne(id) {
        const tenant = await this.tenantRepository.findOne({
            where: { id, isActive: true },
        });
        if (!tenant) {
            throw new common_1.NotFoundException('Tenant not found');
        }
        return tenant;
    }
    async findBySubdomain(subdomain) {
        const tenant = await this.tenantRepository.findOne({
            where: { subdomain, isActive: true },
        });
        if (!tenant) {
            throw new common_1.NotFoundException('Tenant not found');
        }
        return tenant;
    }
    async update(id, updateTenantDto, currentUser) {
        const tenant = await this.findOne(id);
        if (currentUser.tenantId !== tenant.id || currentUser.role !== user_entity_1.UserRole.ADMIN) {
            throw new common_1.ForbiddenException('Insufficient permissions to update this tenant');
        }
        if (updateTenantDto.subdomain && updateTenantDto.subdomain !== tenant.subdomain) {
            const existingTenant = await this.tenantRepository.findOne({
                where: { subdomain: updateTenantDto.subdomain },
            });
            if (existingTenant) {
                throw new common_1.ConflictException('Subdomain already exists');
            }
        }
        Object.assign(tenant, updateTenantDto);
        return this.tenantRepository.save(tenant);
    }
    async remove(id, currentUser) {
        const tenant = await this.findOne(id);
        if (currentUser.tenantId !== tenant.id || currentUser.role !== user_entity_1.UserRole.ADMIN) {
            throw new common_1.ForbiddenException('Insufficient permissions to delete this tenant');
        }
        await this.tenantRepository.update(id, { isActive: false });
    }
    async getTenantUsers(tenantId, currentUser) {
        if (currentUser.tenantId !== tenantId || currentUser.role !== user_entity_1.UserRole.ADMIN) {
            throw new common_1.ForbiddenException('Insufficient permissions to view tenant users');
        }
        return this.userRepository.find({
            where: { tenantId, isActive: true },
            select: ['id', 'email', 'firstName', 'lastName', 'role', 'createdAt', 'lastLoginAt'],
            order: { createdAt: 'DESC' },
        });
    }
    async updateTenantSettings(tenantId, settings, currentUser) {
        const tenant = await this.findOne(tenantId);
        if (currentUser.tenantId !== tenant.id || currentUser.role !== user_entity_1.UserRole.ADMIN) {
            throw new common_1.ForbiddenException('Insufficient permissions to update tenant settings');
        }
        const existingSettings = tenant.settings ? JSON.parse(tenant.settings) : {};
        const updatedSettings = { ...existingSettings, ...settings };
        tenant.settings = JSON.stringify(updatedSettings);
        return this.tenantRepository.save(tenant);
    }
    async updateSamlConfig(tenantId, samlConfig, currentUser) {
        const tenant = await this.findOne(tenantId);
        if (currentUser.tenantId !== tenant.id || currentUser.role !== user_entity_1.UserRole.ADMIN) {
            throw new common_1.ForbiddenException('Insufficient permissions to update SAML configuration');
        }
        const existingSamlConfig = tenant.samlConfig ? JSON.parse(tenant.samlConfig) : {};
        const updatedSamlConfig = { ...existingSamlConfig, ...samlConfig };
        tenant.samlConfig = JSON.stringify(updatedSamlConfig);
        return this.tenantRepository.save(tenant);
    }
};
exports.TenantService = TenantService;
exports.TenantService = TenantService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(tenant_entity_1.Tenant)),
    __param(1, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], TenantService);
//# sourceMappingURL=tenant.service.js.map