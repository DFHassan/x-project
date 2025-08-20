import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { Tenant, User, Chat } from '../entities';

export const getDatabaseConfig = (configService: ConfigService): TypeOrmModuleOptions => {
  const databaseType = configService.get<string>('DATABASE_TYPE', 'sqlite');
  
  const baseConfig = {
    entities: [Tenant, User, Chat],
    synchronize: configService.get<string>('NODE_ENV') === 'development',
    logging: configService.get<string>('NODE_ENV') === 'development',
  };

  if (databaseType === 'sqlite') {
    return {
      ...baseConfig,
      type: 'sqlite',
      database: configService.get<string>('DATABASE_PATH', './database.sqlite'),
    };
  }

  // PostgreSQL configuration for production
  return {
    ...baseConfig,
    type: 'postgres',
    host: configService.get<string>('DB_HOST', 'localhost'),
    port: configService.get<number>('DB_PORT', 5432),
    username: configService.get<string>('DB_USERNAME'),
    password: configService.get<string>('DB_PASSWORD'),
    database: configService.get<string>('DB_NAME'),
    ssl: configService.get<string>('NODE_ENV') === 'production' ? { rejectUnauthorized: false } : false,
  };
};