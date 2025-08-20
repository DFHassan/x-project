"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDatabaseConfig = void 0;
const entities_1 = require("../entities");
const getDatabaseConfig = (configService) => {
    const databaseType = configService.get('DATABASE_TYPE', 'sqlite');
    const baseConfig = {
        entities: [entities_1.Tenant, entities_1.User, entities_1.Chat],
        synchronize: configService.get('NODE_ENV') === 'development',
        logging: configService.get('NODE_ENV') === 'development',
    };
    if (databaseType === 'sqlite') {
        return {
            ...baseConfig,
            type: 'sqlite',
            database: configService.get('DATABASE_PATH', './database.sqlite'),
        };
    }
    return {
        ...baseConfig,
        type: 'postgres',
        host: configService.get('DB_HOST', 'localhost'),
        port: configService.get('DB_PORT', 5432),
        username: configService.get('DB_USERNAME'),
        password: configService.get('DB_PASSWORD'),
        database: configService.get('DB_NAME'),
        ssl: configService.get('NODE_ENV') === 'production' ? { rejectUnauthorized: false } : false,
    };
};
exports.getDatabaseConfig = getDatabaseConfig;
//# sourceMappingURL=database.config.js.map