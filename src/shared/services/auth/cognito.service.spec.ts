import { Test, TestingModule } from '@nestjs/testing';
import { CognitoService } from './cognito.service';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException } from '@nestjs/common';

// Mock the AWS SDK module
jest.mock('@aws-sdk/client-cognito-identity-provider', () => {
  const mCognitoClient = {
    send: jest.fn(),
  };
  return {
    CognitoIdentityProviderClient: jest.fn(() => mCognitoClient),
    InitiateAuthCommand: jest.fn(),
    SignUpCommand: jest.fn(),
    AdminConfirmSignUpCommand: jest.fn(),
    ConfirmSignUpCommand: jest.fn(),
    GlobalSignOutCommand: jest.fn(),
  };
});

describe('CognitoService', () => {
  let service: CognitoService;
  let cognitoClientMock: any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CognitoService,
        {
          provide: ConfigService,
          useValue: {
            getOrThrow: jest.fn((key) => {
              if (key === 'AWS_REGION') return 'us-east-1';
              if (key === 'AWS_COGNITO_USER_POOL_ID') return 'pool-id';
              if (key === 'AWS_COGNITO_CLIENT_ID') return 'client-id';
              return null;
            }),
            get: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<CognitoService>(CognitoService);
    service.onModuleInit(); // Initialize client

    // Get the mocked client instance
    // Since it's private, we can access it via the mocked constructor or just cast service to any
    cognitoClientMock = (service as any).cognitoClient;
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('signIn', () => {
    const loginDto = {
      email: 'test@example.com',
      password: 'Password123!',
    };

    it('should sign in successfully', async () => {
      cognitoClientMock.send.mockResolvedValue({
        AuthenticationResult: {
          AccessToken: 'access-token',
          IdToken: 'id-token',
          RefreshToken: 'refresh-token',
        },
      });

      const result = await service.signIn(loginDto);
      expect(result).toBeDefined();
      expect(result.AccessToken).toBe('access-token');
    });

    it('should throw UnauthorizedException if UserNotConfirmedException occurs', async () => {
      cognitoClientMock.send.mockRejectedValue({
        name: 'UserNotConfirmedException',
        message: 'User is not confirmed',
      });

      await expect(service.signIn(loginDto)).rejects.toThrow(UnauthorizedException);
      await expect(service.signIn(loginDto)).rejects.toThrow('User is not confirmed. Please confirm your account.');
    });
  });
});
