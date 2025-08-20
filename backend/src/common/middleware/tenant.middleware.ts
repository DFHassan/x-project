import { Injectable, NestMiddleware, BadRequestException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tenant } from '../../entities/tenant.entity';

export interface TenantRequest extends Request {
  tenant?: Tenant;
  tenantId?: string;
}

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  constructor(
    @InjectRepository(Tenant)
    private tenantRepository: Repository<Tenant>,
  ) {}

  async use(req: TenantRequest, res: Response, next: NextFunction) {
    let tenantIdentifier: string | null = null;

    // Strategy 1: Extract from subdomain
    const host = req.get('host');
    if (host) {
      const subdomain = host.split('.')[0];
      if (subdomain && subdomain !== 'localhost' && subdomain !== '127' && !subdomain.includes(':')) {
        tenantIdentifier = subdomain;
      }
    }

    // Strategy 2: Extract from X-Tenant-ID header
    if (!tenantIdentifier) {
      tenantIdentifier = req.headers['x-tenant-id'] as string;
    }

    // Strategy 3: Extract from JWT token (if user is authenticated)
    if (!tenantIdentifier && req.user && (req.user as any).tenantId) {
      const tenant = await this.tenantRepository.findOne({
        where: { id: (req.user as any).tenantId, isActive: true },
      });
      if (tenant) {
        req.tenant = tenant;
        req.tenantId = tenant.id;
        return next();
      }
    }

    // Strategy 4: Extract from query parameter (for development/testing)
    if (!tenantIdentifier) {
      tenantIdentifier = req.query.tenant as string;
    }

    if (tenantIdentifier) {
      let tenant: Tenant | null = null;

      // Try to find by subdomain first, then by ID
      if (tenantIdentifier.length < 36) { // Likely a subdomain
        tenant = await this.tenantRepository.findOne({
          where: { subdomain: tenantIdentifier, isActive: true },
        });
      } else { // Likely a UUID
        tenant = await this.tenantRepository.findOne({
          where: { id: tenantIdentifier, isActive: true },
        });
      }

      if (!tenant) {
        throw new BadRequestException('Tenant not found or inactive');
      }

      req.tenant = tenant;
      req.tenantId = tenant.id;
    }

    next();
  }
}