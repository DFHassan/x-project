import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import { User, UserRole } from '../entities/user.entity';
import { Tenant } from '../entities/tenant.entity';
import { RegisterDto } from './dto';
export declare class AuthService {
    private userRepository;
    private tenantRepository;
    private jwtService;
    constructor(userRepository: Repository<User>, tenantRepository: Repository<Tenant>, jwtService: JwtService);
    validateUser(email: string, password: string): Promise<User | null>;
    login(user: User): Promise<{
        access_token: string;
        user: {
            id: string;
            email: string;
            firstName: string;
            lastName: string;
            role: UserRole;
            tenant: {
                id: string;
                name: string;
                subdomain: string;
            };
        };
    }>;
    register(registerDto: RegisterDto, tenantId?: string): Promise<{
        access_token: string;
        user: {
            id: string;
            email: string;
            firstName: string;
            lastName: string;
            role: UserRole;
            tenant: {
                id: string;
                name: string;
                subdomain: string;
            };
        };
    }>;
    createTenantWithAdmin(tenantData: {
        name: string;
        subdomain: string;
    }, adminData: RegisterDto): Promise<{
        access_token: string;
        user: {
            id: string;
            email: string;
            firstName: string;
            lastName: string;
            role: UserRole;
            tenant: {
                id: string;
                name: string;
                subdomain: string;
            };
        };
    }>;
}
