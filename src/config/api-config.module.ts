import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ApiConfigService, validate } from './api-config.service';

@Global()
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate,
    }),
  ],
  providers: [ApiConfigService],
  exports: [ApiConfigService, ConfigModule],
})
export class ApiConfigModule {}
