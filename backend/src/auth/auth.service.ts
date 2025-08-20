import { Injectable, ConflictException, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User, UserRole } from '../entities/user.entity';
import { Tenant } from '../entities/tenant.entity';
import { LoginDto, RegisterDto } from './dto';
import { JwtPayload } from './strategies/jwt.strategy';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Tenant)
    private tenantRepository: Repository<Tenant>,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string): Promise<User | null> {
    const user = await this.userRepository.findOne({
      where: { email, isActive: true },
      relations: ['tenant'],
    });

    if (user && user.password && await bcrypt.compare(password, user.password)) {
      if (!user.tenant.isActive) {
        throw new UnauthorizedException('Tenant is inactive');
      }
      return user;
    }

    return null;
  }

  async login(user: User) {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      tenantId: user.tenantId,
      role: user.role,
    };

    // Update last login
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

  async register(registerDto: RegisterDto, tenantId?: string) {
    const { email, password, firstName, lastName, tenantSubdomain } = registerDto;

    // Check if user already exists
    const existingUser = await this.userRepository.findOne({ where: { email } });
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    let tenant: Tenant;

    if (tenantId) {
      // User is being added to an existing tenant
      const foundTenant = await this.tenantRepository.findOne({ where: { id: tenantId, isActive: true } });
      if (!foundTenant) {
        throw new BadRequestException('Tenant not found or inactive');
      }
      tenant = foundTenant;
    } else if (tenantSubdomain) {
      // Find existing tenant by subdomain
      const foundTenant = await this.tenantRepository.findOne({ where: { subdomain: tenantSubdomain, isActive: true } });
      if (!foundTenant) {
        throw new BadRequestException('Tenant not found');
      }
      tenant = foundTenant;
    } else {
      throw new BadRequestException('Tenant information is required');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = this.userRepository.create({
      email,
      password: hashedPassword,
      firstName,
      lastName,
      tenantId: tenant.id,
      role: UserRole.MEMBER,
    });

    const savedUser = await this.userRepository.save(user);
    
    // Load user with tenant relation
    const userWithTenant = await this.userRepository.findOne({
      where: { id: savedUser.id },
      relations: ['tenant'],
    });

    if (!userWithTenant) {
      throw new Error('User not found after creation');
    }

    return this.login(userWithTenant);
  }

  async createTenantWithAdmin(tenantData: { name: string; subdomain: string }, adminData: RegisterDto) {
    // Check if subdomain is already taken
    const existingTenant = await this.tenantRepository.findOne({ 
      where: { subdomain: tenantData.subdomain } 
    });
    if (existingTenant) {
      throw new ConflictException('Subdomain already taken');
    }

    // Check if admin email already exists
    const existingUser = await this.userRepository.findOne({ 
      where: { email: adminData.email } 
    });
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Create tenant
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

    // Create admin user
    const hashedPassword = await bcrypt.hash(adminData.password, 12);
    const adminUser = this.userRepository.create({
      email: adminData.email,
      password: hashedPassword,
      firstName: adminData.firstName,
      lastName: adminData.lastName,
      tenantId: savedTenant.id,
      role: UserRole.ADMIN,
    });

    const savedUser = await this.userRepository.save(adminUser);

    // Load user with tenant relation
    const userWithTenant = await this.userRepository.findOne({
      where: { id: savedUser.id },
      relations: ['tenant'],
    });

    if (!userWithTenant) {
      throw new Error('User not found after creation');
    }

    return this.login(userWithTenant);
  }
}