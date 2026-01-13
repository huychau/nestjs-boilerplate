import { Global, Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';

import { CognitoService } from './services/auth/cognito.service';
import { User } from '@/modules/user/entities/user.entity';
import { ApiConfigModule } from '@/config/api-config.module';
import { JwtStrategy } from '@/auth/strategies/jwt.strategy';

@Global()
@Module({
  imports: [PassportModule.register({ defaultStrategy: 'jwt' }), TypeOrmModule.forFeature([User]), ApiConfigModule],
  providers: [CognitoService, JwtStrategy],
  exports: [CognitoService, JwtStrategy, PassportModule],
})
export class SharedModule {}
