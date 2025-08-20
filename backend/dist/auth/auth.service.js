"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const bcrypt = __importStar(require("bcryptjs"));
const user_entity_1 = require("../entities/user.entity");
const tenant_entity_1 = require("../entities/tenant.entity");
let AuthService = class AuthService {
    userRepository;
    tenantRepository;
    jwtService;
    constructor(userRepository, tenantRepository, jwtService) {
        this.userRepository = userRepository;
        this.tenantRepository = tenantRepository;
        this.jwtService = jwtService;
    }
    async validateUser(email, password) {
        const user = await this.userRepository.findOne({
            where: { email, isActive: true },
            relations: ['tenant'],
        });
        if (user && user.password && await bcrypt.compare(password, user.password)) {
            if (!user.tenant.isActive) {
                throw new common_1.UnauthorizedException('Tenant is inactive');
            }
            return user;
        }
        return null;
    }
    async login(user) {
        const payload = {
            sub: user.id,
            email: user.email,
            tenantId: user.tenantId,
            role: user.role,
        };
        await this.userRepository.update(user.id, { lastLoginAt: new Date() });
        return {
            access_token: this.jwtService.sign(payload),
            user: {
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                role: user.role,
                tenant: {
                    id: user.tenant.id,
                    name: user.tenant.name,
                    subdomain: user.tenant.subdomain,
                },
            },
        };
    }
    async register(registerDto, tenantId) {
        const { email, password, firstName, lastName, tenantSubdomain } = registerDto;
        const existingUser = await this.userRepository.findOne({ where: { email } });
        if (existingUser) {
            throw new common_1.ConflictException('User with this email already exists');
        }
        let tenant;
        if (tenantId) {
            const foundTenant = await this.tenantRepository.findOne({ where: { id: tenantId, isActive: true } });
            if (!foundTenant) {
                throw new common_1.BadRequestException('Tenant not found or inactive');
            }
            tenant = foundTenant;
        }
        else if (tenantSubdomain) {
            const foundTenant = await this.tenantRepository.findOne({ where: { subdomain: tenantSubdomain, isActive: true } });
            if (!foundTenant) {
                throw new common_1.BadRequestException('Tenant not found');
            }
            tenant = foundTenant;
        }
        else {
            throw new common_1.BadRequestException('Tenant information is required');
        }
        const hashedPassword = await bcrypt.hash(password, 12);
        const user = this.userRepository.create({
            email,
            password: hashedPassword,
            firstName,
            lastName,
            tenantId: tenant.id,
            role: user_entity_1.UserRole.MEMBER,
        });
        const savedUser = await this.userRepository.save(user);
        const userWithTenant = await this.userRepository.findOne({
            where: { id: savedUser.id },
            relations: ['tenant'],
        });
        if (!userWithTenant) {
            throw new Error('User not found after creation');
        }
        return this.login(userWithTenant);
    }
    async createTenantWithAdmin(tenantData, adminData) {
        const existingTenant = await this.tenantRepository.findOne({
            where: { subdomain: tenantData.subdomain }
        });
        if (existingTenant) {
            throw new common_1.ConflictException('Subdomain already taken');
        }
        const existingUser = await this.userRepository.findOne({
            where: { email: adminData.email }
        });
        if (existingUser) {
            throw new common_1.ConflictException('User with this email already exists');
        }
        const tenant = this.tenantRepository.create({
            name: tenantData.name,
            subdomain: tenantData.subdomain,
            settings: JSON.stringify({
                allowUserRegistration: true,
                maxUsers: 100,
                features: ['chat', 'basic-analytics'],
            }),
        });
        const savedTenant = await this.tenantRepository.save(tenant);
        const hashedPassword = await bcrypt.hash(adminData.password, 12);
        const adminUser = this.userRepository.create({
            email: adminData.email,
            password: hashedPassword,
            firstName: adminData.firstName,
            lastName: adminData.lastName,
            tenantId: savedTenant.id,
            role: user_entity_1.UserRole.ADMIN,
        });
        const savedUser = await this.userRepository.save(adminUser);
        const userWithTenant = await this.userRepository.findOne({
            where: { id: savedUser.id },
            relations: ['tenant'],
        });
        if (!userWithTenant) {
            throw new Error('User not found after creation');
        }
        return this.login(userWithTenant);
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(tenant_entity_1.Tenant)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        jwt_1.JwtService])
], AuthService);
//# sourceMappingURL=auth.service.js.map