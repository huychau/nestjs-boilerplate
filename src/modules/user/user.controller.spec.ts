import { Test, TestingModule } from '@nestjs/testing';
import { UserController } from './user.controller';
import { UserService } from './user.service';

import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';

describe('UserController', () => {
  let controller: UserController;
  let service: UserService;

  const mockUser: User = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    email: 'test@example.com',
    authId: null,
    firstName: 'John',
    lastName: 'Doe',
    isActive: true,
    createdAt: new Date('2025-11-26T10:00:00.000Z'),
    updatedAt: new Date('2025-11-26T10:00:00.000Z'),
  } as unknown as User;

  const mockUserService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findAllUsers: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserController],
      providers: [
        {
          provide: UserService,
          useValue: mockUserService,
        },
      ],
    }).compile();

    controller = module.get<UserController>(UserController);
    service = module.get<UserService>(UserService);

    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    const paginationDto = { limit: 10, offset: 0 };

    it('should return a paginated result of users', async () => {
      const paginatedResult = {
        data: [mockUser],
        meta: {
          pagination: {
            total: 1,
            limit: 10,
            offset: 0,
          },
        },
      };
      mockUserService.findAllUsers.mockResolvedValue(paginatedResult);

      const result = await controller.findAll(paginationDto);

      expect(service.findAllUsers).toHaveBeenCalledWith(paginationDto);
      expect(result).toEqual(paginatedResult);
    });

    it('should return empty data when no users exist', async () => {
      const emptyResult = {
        data: [],
        meta: {
          pagination: {
            total: 0,
            limit: 10,
            offset: 0,
          },
        },
      };
      mockUserService.findAllUsers.mockResolvedValue(emptyResult);

      const result = await controller.findAll(paginationDto);

      expect(result).toEqual(emptyResult);
    });
  });

  describe('findOne', () => {
    it('should return a user by id', async () => {
      mockUserService.findOne.mockResolvedValue(mockUser);

      const result = await controller.findOne(mockUser.id);

      expect(service.findOne).toHaveBeenCalledWith(mockUser.id);
      expect(result).toEqual(mockUser);
    });
  });

  describe('update', () => {
    it('should update a user', async () => {
      const updateUserDto: UpdateUserDto = {
        firstName: 'Jane',
        lastName: 'Smith',
      };
      const updatedUser = { ...mockUser, ...updateUserDto };

      mockUserService.update.mockResolvedValue(updatedUser);

      const result = await controller.update(mockUser.id, updateUserDto);

      expect(service.update).toHaveBeenCalledWith(mockUser.id, updateUserDto);
      expect(result).toEqual(updatedUser);
    });
  });

  describe('remove', () => {
    it('should remove a user', async () => {
      mockUserService.remove.mockResolvedValue(undefined);

      await controller.remove(mockUser.id);

      expect(service.remove).toHaveBeenCalledWith(mockUser.id);
    });
  });
});
