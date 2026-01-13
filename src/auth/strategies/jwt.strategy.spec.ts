import { Test, TestingModule } from '@nestjs/testing';
import { JwtStrategy } from './jwt.strategy';
import { ApiConfigService } from '@/config/api-config.service';
import { UnauthorizedException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from '@/modules/user/entities/user.entity';
import { Repository } from 'typeorm';

describe('JwtStrategy', () => {
  let strategy: JwtStrategy;
  let userRepository: Repository<User>;

  const mockConfigService = {
    awsRegion: 'us-east-1',
    awsCognitoUserPoolId: 'pool-id',
    awsCognitoClientId: 'client-id',
  };

  const mockUserRepository = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JwtStrategy,
        {
          provide: ApiConfigService,
          useValue: mockConfigService,
        },
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepository,
        },
      ],
    }).compile();

    strategy = module.get<JwtStrategy>(JwtStrategy);
    userRepository = module.get<Repository<User>>(getRepositoryToken(User));
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(strategy).toBeDefined();
  });

  describe('validate', () => {
    const payload = {
      sub: 'auth-id-123',
      email: 'test@example.com',
      'cognito:username': 'testuser',
    };

    it('should return user if found', async () => {
      const user = {
        id: 'user-id',
        email: 'test@example.com',
        authId: 'auth-id-123',
      };
      mockUserRepository.findOne.mockResolvedValue(user);

      const result = await strategy.validate(payload);
      expect(result).toEqual(user);
      expect(userRepository.findOne).toHaveBeenCalledWith({
        where: { authId: payload.sub },
        select: ['id', 'authId', 'email'],
      });
    });

    it('should throw UnauthorizedException if user not found', async () => {
      mockUserRepository.findOne.mockResolvedValue(null);

      await expect(strategy.validate(payload)).rejects.toThrow(UnauthorizedException);
      expect(userRepository.findOne).toHaveBeenCalledWith({
        where: { authId: payload.sub },
        select: ['id', 'authId', 'email'],
      });
    });
  });
});
