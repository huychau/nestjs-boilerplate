import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';
import { UserResponseDto } from './user-response.dto';

@Exclude()
export class LoginResponseDto {
  @Expose()
  @ApiProperty({
    description: 'ID token for authentication',
    example: 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  idToken: string;

  @Expose()
  @ApiProperty({
    description: 'Access token for API requests',
    example: 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  accessToken: string;

  @Expose()
  @ApiProperty({
    description: 'Refresh token to get new access tokens',
    example: 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  refreshToken: string;

  @Expose()
  @ApiProperty({
    description: 'Token expiration time in seconds',
    example: 3600,
  })
  expiresIn: number;

  @Expose()
  @Type(() => UserResponseDto)
  @ApiProperty({
    description: 'User profile information',
    type: UserResponseDto,
  })
  user: UserResponseDto;
}
