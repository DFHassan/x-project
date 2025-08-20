export declare class UpdateTenantDto {
    name?: string;
    subdomain?: string;
    settings?: {
        allowUserRegistration?: boolean;
        maxUsers?: number;
        features?: string[];
    };
    samlConfig?: {
        enabled?: boolean;
        entityId?: string;
        ssoUrl?: string;
        certificate?: string;
    };
}
