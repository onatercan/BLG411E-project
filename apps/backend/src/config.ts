import { Logger } from '@nestjs/common';
import * as dotenv from 'dotenv';

dotenv.config();

function getEnv(key: string, defaultValue?: string): string {
  const value = process.env[key];
  if (value != null) return value;
  if (defaultValue != null) return defaultValue;
  throw new Error(`Environment variable ${key} is not set`);
}

export const CONFIG = {
  DATABASE: {
    type: 'postgres' as const,
    host: getEnv('DB_HOST'),
    port: parseInt(getEnv('DB_PORT', '5432')),
    username: getEnv('DB_USER'),
    password: getEnv('DB_PASS'),
    database: getEnv('DB_NAME'),
    entities: [__dirname + '/src/**/*.entity{.ts,.js}'],
    autoLoadEntities: true,
    synchronize: false,
  },
  STRIPE: {
    secretKey: getEnv('STRIPE_SECRET_KEY', ''),
    publicKey: getEnv('STRIPE_PUBLIC_KEY', ''),
    webhookSecret: getEnv('STRIPE_WEBHOOK_SECRET', ''), // Optional for webhooks
  },
};

if (process.env.NODE_ENV === 'development') {
  const logger = new Logger('Config');
  logger.log('Using configuration', CONFIG);
}
