import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { CognitoService } from '@/shared/services/auth/cognito.service';
import { UserService } from '@/modules/user/user.service';
import { RegisterDto } from '@/auth/dto/register.dto';
import { ConflictException } from '@nestjs/common';
import { User } from '@/modules/user/entities/user.entity';

describe('AuthController', () => {
  let controller: AuthController;
  let cognitoService: CognitoService;
  let userService: UserService;

  const mockCognitoService = {
    signUp: jest.fn(),
    adminConfirmSignUp: jest.fn(),
    signIn: jest.fn(),
  };

  const mockUserService = {
    findByEmail: jest.fn(),
    create: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: CognitoService,
          useValue: mockCognitoService,
        },
        {
          provide: UserService,
          useValue: mockUserService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    cognitoService = module.get<CognitoService>(CognitoService);
    userService = module.get<UserService>(UserService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('register', () => {
    it('should throw ConflictException if email already exists', async () => {
      const registerDto: RegisterDto = {
        email: 'test@example.com',
        password: 'Password123!',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '+1234567890',
      };

      mockUserService.findByEmail.mockResolvedValue({
        id: '1',
        email: 'test@example.com',
      } as User);

      await expect(controller.register(registerDto)).rejects.toThrow(ConflictException);
      expect(userService.findByEmail).toHaveBeenCalledWith(registerDto.email);
      expect(cognitoService.signUp).not.toHaveBeenCalled();
    });

    it('should proceed with registration if email is unique', async () => {
      const registerDto: RegisterDto = {
        email: 'new@example.com',
        password: 'Password123!',
        firstName: 'Jane',
        lastName: 'Doe',
        phoneNumber: '+1234567890',
      };

      mockUserService.findByEmail.mockResolvedValue(null);
      mockCognitoService.signUp.mockResolvedValue({ UserSub: 'auth-id-123' });
      mockCognitoService.adminConfirmSignUp.mockResolvedValue(undefined);
      mockUserService.create.mockResolvedValue({
        ...registerDto,
        id: 'user-id-123',
        authId: 'auth-id-123',
      });

      await controller.register(registerDto);

      expect(userService.findByEmail).toHaveBeenCalledWith(registerDto.email);
      expect(cognitoService.signUp).toHaveBeenCalledWith(registerDto);
      expect(cognitoService.adminConfirmSignUp).toHaveBeenCalledWith(registerDto.email);
      expect(userService.create).toHaveBeenCalled();
      expect(cognitoService).toBeDefined();
    });
  });
});
