# API Decorator Guidelines

This document provides guidelines for using composite API decorators in controllers to maintain consistency and reduce code repetition.

## Overview

The project uses **composite decorators** that combine common patterns for API endpoints. These decorators automatically handle:

- Swagger/OpenAPI documentation
- Response serialization (DTO transformation)
- Standard error responses
- HTTP status codes

## Available Decorators

### `@ApiGetAll(dto, summary?)`

Use for **list/get all** endpoints that return an array of items.

**Includes:**

- `@ApiOperation` - Operation documentation
- `@ApiListResponse` - Array response schema
- `@Serialize` - DTO serialization

**Example:**

```typescript
@Get()
@ApiGetAll(UserResponseDto, 'Get all users')
findAll(): Promise<UserResponseDto[]> {
  return this.userService.findAll();
}
```

**Generated Swagger:**

- 200 response with array of DTOs
- Operation summary

---

### `@ApiGetOne(dto, summary?, paramName?)`

Use for **get by ID** endpoints that return a single item.

**Includes:**

- `@ApiOperation` - Operation documentation
- `@ApiParam` - Path parameter documentation
- `@ApiStandardResponse(200)` - Success response
- `@ApiErrorResponse(404)` - Not found error
- `@Serialize` - DTO serialization

**Parameters:**

- `dto` - Response DTO class
- `summary` - Operation summary (default: 'Get item by ID')
- `paramName` - Path parameter name (default: 'id')

**Example:**

```typescript
@Get(':id')
@ApiGetOne(UserResponseDto, 'Get a user by ID')
findOne(@Param('id') id: string): Promise<UserResponseDto> {
  return this.userService.findOne(id);
}
```

**Generated Swagger:**

- 200 response with DTO
- 404 error response
- Path parameter documentation

---

### `@ApiCreate(dto, summary?)`

Use for **create/POST** endpoints.

**Includes:**

- `@ApiOperation` - Operation documentation
- `@ApiStandardResponse(201)` - Created response
- `@ApiErrorResponse(400)` - Bad request error
- `@Serialize` - DTO serialization

**Example:**

```typescript
@Post()
@ApiCreate(UserResponseDto, 'Create a new user')
create(@Body() createDto: CreateUserDto): Promise<UserResponseDto> {
  return this.userService.create(createDto);
}
```

**Generated Swagger:**

- 201 response with DTO
- 400 error response

---

### `@ApiUpdate(dto, summary?, paramName?, includeConflictError?)`

Use for **update/PATCH/PUT** endpoints.

**Includes:**

- `@ApiOperation` - Operation documentation
- `@ApiParam` - Path parameter documentation
- `@ApiStandardResponse(200)` - Success response
- `@ApiErrorResponse(404)` - Not found error
- `@ApiErrorResponse(400)` - Bad request error
- `@ApiErrorResponse(409)` - Conflict error (optional)
- `@Serialize` - DTO serialization

**Parameters:**

- `dto` - Response DTO class
- `summary` - Operation summary (default: 'Update item')
- `paramName` - Path parameter name (default: 'id')
- `includeConflictError` - Include 409 error (default: true)

**Example:**

```typescript
@Patch(':id')
@ApiUpdate(UserResponseDto, 'Update a user')
update(
  @Param('id') id: string,
  @Body() updateDto: UpdateUserDto,
): Promise<UserResponseDto> {
  return this.userService.update(id, updateDto);
}
```

**Generated Swagger:**

- 200 response with DTO
- 404, 400, 409 error responses
- Path parameter documentation

---

### `@ApiDelete(summary?, paramName?)`

Use for **delete/DELETE** endpoints.

**Includes:**

- `@HttpCode(204)` - No content status
- `@ApiOperation` - Operation documentation
- `@ApiParam` - Path parameter documentation
- `@ApiStandardResponse(204)` - No content response
- `@ApiErrorResponse(404)` - Not found error

**Parameters:**

- `summary` - Operation summary (default: 'Delete item')
- `paramName` - Path parameter name (default: 'id')

**Example:**

```typescript
@Delete(':id')
@ApiDelete('Delete a user')
remove(@Param('id') id: string): Promise<void> {
  return this.userService.remove(id);
}
```

**Generated Swagger:**

- 204 no content response
- 404 error response
- Path parameter documentation

---

## Complete Controller Example

```typescript
import { Controller, Get, Post, Patch, Delete, Param, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { ApiGetAll, ApiGetOne, ApiCreate, ApiUpdate, ApiDelete } from '@/common/decorators';
import { JwtAuthGuard } from '@/shared/services/auth/jwt-auth.guard';
import { ItemService } from './item.service';
import { ItemResponseDto } from './dto/item-response.dto';
import { CreateItemDto } from './dto/create-item.dto';
import { UpdateItemDto } from './dto/update-item.dto';

@ApiTags('items')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard)
@Controller('items')
export class ItemController {
  constructor(private readonly itemService: ItemService) {}

  @Get()
  @ApiGetAll(ItemResponseDto, 'Get all items')
  findAll(): Promise<ItemResponseDto[]> {
    return this.itemService.findAll();
  }

  @Get(':id')
  @ApiGetOne(ItemResponseDto, 'Get an item by ID')
  findOne(@Param('id') id: string): Promise<ItemResponseDto> {
    return this.itemService.findOne(id);
  }

  @Post()
  @ApiCreate(ItemResponseDto, 'Create a new item')
  create(@Body() createDto: CreateItemDto): Promise<ItemResponseDto> {
    return this.itemService.create(createDto);
  }

  @Patch(':id')
  @ApiUpdate(ItemResponseDto, 'Update an item')
  update(@Param('id') id: string, @Body() updateDto: UpdateItemDto): Promise<ItemResponseDto> {
    return this.itemService.update(id, updateDto);
  }

  @Delete(':id')
  @ApiDelete('Delete an item')
  remove(@Param('id') id: string): Promise<void> {
    return this.itemService.remove(id);
  }
}
```

## Benefits

1. **Consistency** - All endpoints follow the same documentation pattern
2. **Less Code** - Reduce 3-5 decorators to just 1 per endpoint
3. **Maintainability** - Change response format in one place
4. **Type Safety** - Full TypeScript support with generics
5. **Auto-Serialization** - DTOs are automatically applied via `@Serialize`

## Custom Scenarios

### Custom Parameter Name

```typescript
@Get('user/:userId')
@ApiGetOne(UserResponseDto, 'Get user by user ID', 'userId')
findByUserId(@Param('userId') userId: string): Promise<UserResponseDto>
```

### Update Without Conflict Error

```typescript
@Patch(':id')
@ApiUpdate(ItemResponseDto, 'Update item', 'id', false)
update(@Param('id') id: string, @Body() dto: UpdateItemDto): Promise<ItemResponseDto>
```

### Additional Custom Decorators

If you need additional error responses or custom behavior, you can still combine with other decorators:

```typescript
@Get(':id')
@ApiGetOne(UserResponseDto, 'Get a user by ID')
@ApiErrorResponse(403, 'Forbidden - insufficient permissions')
findOne(@Param('id') id: string): Promise<UserResponseDto>
```

## DTO Requirements

For serialization to work correctly, your response DTOs must use `class-transformer` decorators:

```typescript
import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose } from 'class-transformer';

@Exclude()
export class UserResponseDto {
  @Expose()
  @ApiProperty({ description: 'User ID' })
  id: string;

  @Expose()
  @ApiProperty({ description: 'User email' })
  email: string;

  // authId will NOT be exposed in response
  authId: string;
}
```

## Migration Guide

### Before (verbose)

```typescript
@Get(':id')
@ApiOperation({ summary: 'Get a user by ID' })
@ApiParam({ name: 'id', description: 'User ID (UUID)' })
@ApiStandardResponse(200, 'User retrieved successfully', UserResponseDto)
@ApiErrorResponse(404, 'User not found')
@Serialize(UserResponseDto)
findOne(@Param('id') id: string): Promise<UserResponseDto>
```

### After (concise)

```typescript
@Get(':id')
@ApiGetOne(UserResponseDto, 'Get a user by ID')
findOne(@Param('id') id: string): Promise<UserResponseDto>
```

## Related Files

- Implementation: `src/common/decorators/api-crud.decorator.ts`
- Example: `src/modules/user/user.controller.ts`
- Serialization: `src/common/interceptors/serialize.interceptor.ts`
