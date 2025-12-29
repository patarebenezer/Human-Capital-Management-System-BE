import { ValidationPipe, VersioningType } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';
import { Logger, LoggerErrorInterceptor, PinoLogger } from 'nestjs-pino';
import { initializeTransactionalContext } from 'typeorm-transactional';
import { AppModule } from './app.module';
import { setupSwagger } from './config/swagger.config';
import { envalidate } from './shared/utils/envalidate';

async function bootstrap() {
  // Environment Validation
  envalidate();
  initializeTransactionalContext();

  // App
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bufferLogs: true,
    rawBody: true,
  });

  // Port
  const PORT = process.env.PORT;

  // App Prefix
  app.enableVersioning({
    type: VersioningType.URI,
    prefix: 'v',
  });

  // App Body Parser
  app.useBodyParser('urlencoded', { extended: true });

  // App Security
  app.disable('x-powered-by');
  app.enableCors({
    origin: process.env.FRONT_END_URL.split(','),
  });
  app.use(helmet());

  // Pipes
  app.useGlobalPipes(new ValidationPipe({ transform: true }));

  // Logger
  app.useLogger(app.get(Logger));
  app.useGlobalInterceptors(new LoggerErrorInterceptor());

  // Documentation
  if (['development', 'local', 'test'].includes(process.env.NODE_ENV)) {
    setupSwagger(app);
  }

  // Disable Cache ETag
  app.disable('etag');

  // Rate Limiter Proxy for Getting IP
  app.set('trust proxy', true);

  await app.listen(PORT);
  PinoLogger.root.info(`CORS : ${process.env.FRONT_END_URL.split(',')}`);
  PinoLogger.root.info(`Service is running on port ${PORT}`);
}
bootstrap();
