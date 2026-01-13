import { Controller, Get, Patch, Param, Delete, UseGuards, Body, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { ApiGetAll, ApiGetOne, ApiUpdate, ApiDelete } from '@/common/decorators';
import { JwtAuthGuard } from '@/auth/guards';
import { PaginationDto } from '@/common/dto/pagination.dto';
import { PaginatedResult } from '@/common/types/paginated-result.type';
import { UserResponseDto } from '@/modules/auth/dto/user-response.dto';
import { UserService } from './user.service';
import { UpdateUserDto } from './dto/update-user.dto';

@ApiTags('users')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  @ApiGetAll(UserResponseDto, 'Get all users', true)
  async findAll(@Query() paginationDto: PaginationDto): Promise<PaginatedResult<UserResponseDto>> {
    return await this.userService.findAllUsers(paginationDto);
  }

  @Get(':id')
  @ApiGetOne(UserResponseDto, 'Get a user by ID')
  findOne(@Param('id') id: string): Promise<UserResponseDto> {
    return this.userService.findOne(id);
  }

  @Patch(':id')
  @ApiUpdate(UserResponseDto, 'Update a user')
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto): Promise<UserResponseDto> {
    return this.userService.update(id, updateUserDto);
  }

  @Delete(':id')
  @ApiDelete('Delete a user')
  remove(@Param('id') id: string): Promise<void> {
    return this.userService.remove(id);
  }
}
