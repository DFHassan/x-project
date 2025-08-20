import { NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { Repository } from 'typeorm';
import { Tenant } from '../../entities/tenant.entity';
export interface TenantRequest extends Request {
    tenant?: Tenant;
    tenantId?: string;
}
export declare class TenantMiddleware implements NestMiddleware {
    private tenantRepository;
    constructor(tenantRepository: Repository<Tenant>);
    use(req: TenantRequest, res: Response, next: NextFunction): Promise<void>;
}
