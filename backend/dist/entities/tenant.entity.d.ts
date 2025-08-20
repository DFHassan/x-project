import { User } from './user.entity';
export declare class Tenant {
    id: string;
    name: string;
    subdomain: string;
    domain: string;
    isActive: boolean;
    samlConfig?: string;
    settings?: string;
    createdAt: Date;
    updatedAt: Date;
    users: User[];
}
