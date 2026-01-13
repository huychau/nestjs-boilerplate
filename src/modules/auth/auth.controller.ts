import {
  Body,
  Controller,
  Post,
  UnauthorizedException,
  InternalServerErrorException,
  ConflictException,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { ApiCreate } from '@/common/decorators';
import { UserService } from '@/modules/user/user.service';
import { CognitoService } from '@/shared/services/auth/cognito.service';
import { UserResponseDto } from './dto/user-response.dto';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { LoginResponseDto } from './dto/login-response.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly cognitoService: CognitoService,
    private readonly userService: UserService,
  ) {}

  @Post('register')
  @ApiCreate(UserResponseDto, 'Register a new user')
  async register(@Body() registerDto: RegisterDto): Promise<UserResponseDto> {
    // 0. Check if user already exists in DB
    const existingUser = await this.userService.findByEmail(registerDto.email);
    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    // 1. Sign up with Cognito
    const signUpResult = await this.cognitoService.signUp(registerDto);
    const authId = signUpResult.UserSub;

    // 2. Admin confirm user
    await this.cognitoService.adminConfirmSignUp(registerDto.email);

    // 3. Create user in DB
    const user = await this.userService.create({
      email: registerDto.email,
      firstName: registerDto.firstName,
      lastName: registerDto.lastName,
      phoneNumber: registerDto.phoneNumber,
      authId: authId,
    });

    return user;
  }

  @Post('login')
  @ApiCreate(LoginResponseDto, 'Login user')
  async login(@Body() loginDto: LoginDto): Promise<LoginResponseDto> {
    // 1. Sign in with Cognito
    const authResult = await this.cognitoService.signIn(loginDto);

    // 2. Get user profile from DB
    const user = await this.userService.findByEmail(loginDto.email);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    if (!authResult.IdToken || !authResult.AccessToken || !authResult.RefreshToken) {
      throw new InternalServerErrorException('Invalid authentication result');
    }

    return {
      idToken: authResult.IdToken,
      accessToken: authResult.AccessToken,
      refreshToken: authResult.RefreshToken,
      expiresIn: authResult.ExpiresIn || 0,
      user: user,
    };
  }
}
