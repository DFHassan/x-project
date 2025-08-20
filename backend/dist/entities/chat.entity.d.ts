import { User } from './user.entity';
import { Tenant } from './tenant.entity';
export declare class Chat {
    id: string;
    userMessage: string;
    aiResponse: string;
    metadata?: Record<string, any>;
    createdAt: Date;
    userId: string;
    tenantId: string;
    user: User;
    tenant: Tenant;
}
