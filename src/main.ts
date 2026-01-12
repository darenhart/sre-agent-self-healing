import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { validateEnv } from './config/env.config';
import { Logger } from '@nestjs/common';
import * as dotenv from 'dotenv';

// Load .env file before anything else
dotenv.config();

async function bootstrap() {
  const logger = new Logger('Bootstrap');

  // Validate environment variables at startup
  try {
    const env = validateEnv();
    logger.log('Environment variables validated successfully');
    logger.log(`Starting server in ${env.NODE_ENV} mode on port ${env.PORT}`);
  } catch (error) {
    logger.error('Environment validation failed:', error);
    process.exit(1);
  }

  const app = await NestFactory.create(AppModule);

  // Global prefix for all routes
  app.setGlobalPrefix('api');

  const env = validateEnv();
  await app.listen(env.PORT);

  logger.log(`🚀 Application is running on: http://localhost:${env.PORT}/api`);
  logger.log(`📊 Agent configuration: ${env.AGENT_DEFAULT_MODEL}, max ${env.AGENT_MAX_STEPS} steps`);
}

bootstrap();
