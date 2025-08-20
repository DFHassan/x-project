import { TenantService } from './tenant.service';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { UpdateTenantDto } from './dto/update-tenant.dto';
import { User } from '../entities/user.entity';
import { Tenant } from '../entities/tenant.entity';
export declare class TenantController {
    private readonly tenantService;
    constructor(tenantService: TenantService);
    create(createTenantDto: CreateTenantDto): Promise<Tenant>;
    findAll(): Promise<Tenant[]>;
    findOne(id: string): Promise<Tenant>;
    findBySubdomain(subdomain: string): Promise<Tenant>;
    update(id: string, updateTenantDto: UpdateTenantDto, user: User): Promise<Tenant>;
    remove(id: string, user: User): Promise<void>;
    getTenantUsers(id: string, user: User): Promise<User[]>;
    updateSettings(id: string, settings: any, user: User): Promise<Tenant>;
    updateSamlConfig(id: string, samlConfig: any, user: User): Promise<Tenant>;
}
