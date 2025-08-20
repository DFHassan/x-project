import { Injectable, CanActivate, ExecutionContext, BadRequestException } from '@nestjs/common';
import { TenantRequest } from '../middleware/tenant.middleware';

@Injectable()
export class TenantGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<TenantRequest>();
    
    if (!request.tenant && !request.tenantId) {
      throw new BadRequestException('Tenant context is required');
    }
    
    return true;
  }
}