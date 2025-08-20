import { Repository } from 'typeorm';
import { Tenant } from '../entities/tenant.entity';
import { User } from '../entities/user.entity';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { UpdateTenantDto } from './dto/update-tenant.dto';
export declare class TenantService {
    private tenantRepository;
    private userRepository;
    constructor(tenantRepository: Repository<Tenant>, userRepository: Repository<User>);
    create(createTenantDto: CreateTenantDto): Promise<Tenant>;
    findAll(): Promise<Tenant[]>;
    findOne(id: string): Promise<Tenant>;
    findBySubdomain(subdomain: string): Promise<Tenant>;
    update(id: string, updateTenantDto: UpdateTenantDto, currentUser: User): Promise<Tenant>;
    remove(id: string, currentUser: User): Promise<void>;
    getTenantUsers(tenantId: string, currentUser: User): Promise<User[]>;
    updateTenantSettings(tenantId: string, settings: any, currentUser: User): Promise<Tenant>;
    updateSamlConfig(tenantId: string, samlConfig: any, currentUser: User): Promise<Tenant>;
}
