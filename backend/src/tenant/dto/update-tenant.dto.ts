import { IsString, IsOptional, IsObject, Matches } from 'class-validator';

export class UpdateTenantDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  @Matches(/^[a-z0-9-]+$/, { message: 'Subdomain can only contain lowercase letters, numbers, and hyphens' })
  subdomain?: string;

  @IsObject()
  @IsOptional()
  settings?: {
    allowUserRegistration?: boolean;
    maxUsers?: number;
    features?: string[];
  };

  @IsObject()
  @IsOptional()
  samlConfig?: {
    enabled?: boolean;
    entityId?: string;
    ssoUrl?: string;
    certificate?: string;
  };
}