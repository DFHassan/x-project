import { IsString, IsNotEmpty, IsOptional, IsObject, Matches } from 'class-validator';

export class CreateTenantDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^[a-z0-9-]+$/, { message: 'Subdomain can only contain lowercase letters, numbers, and hyphens' })
  subdomain: string;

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