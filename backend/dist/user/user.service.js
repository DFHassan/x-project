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
exports.UserService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const bcrypt = __importStar(require("bcryptjs"));
const user_entity_1 = require("../entities/user.entity");
let UserService = class UserService {
    userRepository;
    constructor(userRepository) {
        this.userRepository = userRepository;
    }
    async create(createUserDto, tenantId, currentUser) {
        if (currentUser.tenantId !== tenantId || currentUser.role !== user_entity_1.UserRole.ADMIN) {
            throw new common_1.ForbiddenException('Insufficient permissions to create users');
        }
        const existingUser = await this.userRepository.findOne({
            where: { email: createUserDto.email },
        });
        if (existingUser) {
            throw new common_1.ConflictException('User with this email already exists');
        }
        const hashedPassword = await bcrypt.hash(createUserDto.password, 12);
        const user = this.userRepository.create({
            ...createUserDto,
            password: hashedPassword,
            tenantId,
        });
        const savedUser = await this.userRepository.save(user);
        const { password, ...userWithoutPassword } = savedUser;
        return userWithoutPassword;
    }
    async findAll(tenantId, currentUser) {
        if (currentUser.tenantId !== tenantId) {
            throw new common_1.ForbiddenException('Insufficient permissions to view users');
        }
        return this.userRepository.find({
            where: { tenantId, isActive: true },
            select: ['id', 'email', 'firstName', 'lastName', 'role', 'createdAt', 'lastLoginAt'],
            order: { createdAt: 'DESC' },
        });
    }
    async findOne(id, currentUser) {
        const user = await this.userRepository.findOne({
            where: { id, isActive: true },
            select: ['id', 'email', 'firstName', 'lastName', 'role', 'createdAt', 'lastLoginAt', 'tenantId'],
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        if (currentUser.tenantId !== user.tenantId && currentUser.id !== user.id) {
            throw new common_1.ForbiddenException('Insufficient permissions to view this user');
        }
        return user;
    }
    async update(id, updateUserDto, currentUser) {
        const user = await this.userRepository.findOne({
            where: { id, isActive: true },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const canUpdate = currentUser.id === user.id ||
            (currentUser.tenantId === user.tenantId && currentUser.role === user_entity_1.UserRole.ADMIN);
        if (!canUpdate) {
            throw new common_1.ForbiddenException('Insufficient permissions to update this user');
        }
        if (updateUserDto.role && currentUser.role !== user_entity_1.UserRole.ADMIN) {
            throw new common_1.ForbiddenException('Only admins can update user roles');
        }
        if (updateUserDto.email && updateUserDto.email !== user.email) {
            const existingUser = await this.userRepository.findOne({
                where: { email: updateUserDto.email },
            });
            if (existingUser) {
                throw new common_1.ConflictException('User with this email already exists');
            }
        }
        Object.assign(user, updateUserDto);
        const savedUser = await this.userRepository.save(user);
        const { password, ...userWithoutPassword } = savedUser;
        return userWithoutPassword;
    }
    async remove(id, currentUser) {
        const user = await this.userRepository.findOne({
            where: { id, isActive: true },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        if (currentUser.tenantId !== user.tenantId || currentUser.role !== user_entity_1.UserRole.ADMIN || currentUser.id === user.id) {
            throw new common_1.ForbiddenException('Insufficient permissions to delete this user');
        }
        await this.userRepository.update(id, { isActive: false });
    }
    async changePassword(userId, changePasswordDto, currentUser) {
        if (currentUser.id !== userId) {
            throw new common_1.ForbiddenException('You can only change your own password');
        }
        const user = await this.userRepository.findOne({
            where: { id: userId, isActive: true },
            select: ['id', 'password'],
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const isCurrentPasswordValid = await bcrypt.compare(changePasswordDto.currentPassword, user.password);
        if (!isCurrentPasswordValid) {
            throw new common_1.BadRequestException('Current password is incorrect');
        }
        const hashedNewPassword = await bcrypt.hash(changePasswordDto.newPassword, 12);
        await this.userRepository.update(userId, { password: hashedNewPassword });
    }
    async getUserStats(tenantId, currentUser) {
        if (currentUser.tenantId !== tenantId || currentUser.role !== user_entity_1.UserRole.ADMIN) {
            throw new common_1.ForbiddenException('Insufficient permissions to view user statistics');
        }
        const totalUsers = await this.userRepository.count({
            where: { tenantId, isActive: true },
        });
        const adminUsers = await this.userRepository.count({
            where: { tenantId, isActive: true, role: user_entity_1.UserRole.ADMIN },
        });
        const memberUsers = await this.userRepository.count({
            where: { tenantId, isActive: true, role: user_entity_1.UserRole.MEMBER },
        });
        return {
            totalUsers,
            adminUsers,
            memberUsers,
        };
    }
};
exports.UserService = UserService;
exports.UserService = UserService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], UserService);
//# sourceMappingURL=user.service.js.map