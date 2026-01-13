import { Module } from '@nestjs/common';

import { UserModule } from '@/modules/user/user.module';
import { SharedModule } from '@/shared/shared.module';

import { AuthController } from './auth.controller';

@Module({
  imports: [SharedModule, UserModule],
  controllers: [AuthController],
})
export class AuthModule {}
