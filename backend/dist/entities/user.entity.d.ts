import { Tenant } from './tenant.entity';
export declare enum UserRole {
    ADMIN = "admin",
    MEMBER = "member"
}
export declare class User {
    id: string;
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role: UserRole;
    isActive: boolean;
    emailVerified: boolean;
    lastLoginAt: Date;
    profile?: string;
    createdAt: Date;
    updatedAt: Date;
    tenantId: string;
    tenant: Tenant;
    get fullName(): string;
}
