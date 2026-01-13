import { applyDecorators, HttpCode, HttpStatus, Type } from '@nestjs/common';
import { ApiOperation, ApiParam } from '@nestjs/swagger';
import { ApiStandardResponse, ApiErrorResponse, ApiListResponse, ApiPaginatedResponse } from './api-response.decorator';
import { Serialize, SerializePaginated } from '@/common/interceptors';

/**
 * Composite decorator for GET all/list endpoints
 * Combines: ApiOperation, ApiPaginatedResponse/ApiListResponse, SerializePaginated/Serialize
 * @param dto - Response DTO class
 * @param summary - Operation summary (default: 'Get all items')
 * @param paginated - Whether to use pagination (default: false)
 * @example
 * // With pagination
 * @Get()
 * @ApiGetAll(UserResponseDto, 'Get all users', true)
 * findAll(@Query() paginationDto: PaginationDto): Promise<PaginatedResult<UserResponseDto>>
 *
 * // Without pagination
 * @Get('list')
 * @ApiGetAll(UserResponseDto, 'Get all users', false)
 * list(): Promise<UserResponseDto[]>
 */
export function ApiGetAll<TModel extends Type<any>>(
  dto: TModel,
  summary: string = 'Get all items',
  paginated: boolean = false,
) {
  if (paginated) {
    return applyDecorators(
      ApiOperation({ summary }),
      ApiPaginatedResponse(200, `${summary} successfully`, dto),
      SerializePaginated(dto),
    );
  }

  return applyDecorators(
    ApiOperation({ summary }),
    ApiListResponse(200, `${summary} successfully`, dto),
    Serialize(dto),
  );
}

/**
 * Composite decorator for GET by ID endpoints
 * Combines: ApiOperation, ApiParam, ApiStandardResponse, ApiErrorResponse(404), Serialize
 * @param dto - Response DTO class
 * @param summary - Operation summary (default: 'Get item by ID')
 * @param paramName - Path parameter name (default: 'id')
 * @example
 * @Get(':id')
 * @ApiGetOne(UserResponseDto, 'Get a user by ID')
 * findOne(@Param('id') id: string): Promise<UserResponseDto>
 */
export function ApiGetOne<TModel extends Type<any>>(
  dto: TModel,
  summary: string = 'Get item by ID',
  paramName: string = 'id',
) {
  return applyDecorators(
    ApiOperation({ summary }),
    ApiParam({ name: paramName, description: `${paramName.toUpperCase()}` }),
    ApiStandardResponse(200, `${summary} successfully`, dto),
    ApiErrorResponse(404, 'Item not found'),
    Serialize(dto),
  );
}

/**
 * Composite decorator for POST/create endpoints
 * Combines: ApiOperation, ApiStandardResponse(201), ApiErrorResponse(400), Serialize
 * @param dto - Response DTO class
 * @param summary - Operation summary (default: 'Create item')
 * @example
 * @Post()
 * @ApiCreate(UserResponseDto, 'Create a new user')
 * create(@Body() createDto: CreateUserDto): Promise<UserResponseDto>
 */
export function ApiCreate<TModel extends Type<any>>(dto: TModel, summary: string = 'Create item') {
  return applyDecorators(
    ApiOperation({ summary }),
    ApiStandardResponse(201, `${summary} successfully`, dto),
    ApiErrorResponse(400, 'Invalid input data'),
    Serialize(dto),
  );
}

/**
 * Composite decorator for PATCH/PUT update endpoints
 * Combines: ApiOperation, ApiParam, ApiStandardResponse, ApiErrorResponse(404, 400, 409), Serialize
 * @param dto - Response DTO class
 * @param summary - Operation summary (default: 'Update item')
 * @param paramName - Path parameter name (default: 'id')
 * @param includeConflictError - Include 409 conflict error (default: true)
 * @example
 * @Patch(':id')
 * @ApiUpdate(UserResponseDto, 'Update a user')
 * update(@Param('id') id: string, @Body() updateDto: UpdateUserDto): Promise<UserResponseDto>
 */
export function ApiUpdate<TModel extends Type<any>>(
  dto: TModel,
  summary: string = 'Update item',
  paramName: string = 'id',
  includeConflictError: boolean = true,
) {
  const decorators = [
    ApiOperation({ summary }),
    ApiParam({ name: paramName, description: `${paramName.toUpperCase()}` }),
    ApiStandardResponse(200, `${summary} successfully`, dto),
    ApiErrorResponse(404, 'Item not found'),
    ApiErrorResponse(400, 'Invalid input data'),
    Serialize(dto),
  ];

  if (includeConflictError) {
    decorators.splice(5, 0, ApiErrorResponse(409, 'Conflict - item already exists'));
  }

  return applyDecorators(...decorators);
}

/**
 * Composite decorator for DELETE endpoints
 * Combines: ApiOperation, ApiParam, HttpCode(204), ApiStandardResponse(204), ApiErrorResponse(404)
 * @param summary - Operation summary (default: 'Delete item')
 * @param paramName - Path parameter name (default: 'id')
 * @example
 * @Delete(':id')
 * @ApiDelete('Delete a user')
 * remove(@Param('id') id: string): Promise<void>
 */
export function ApiDelete(summary: string = 'Delete item', paramName: string = 'id') {
  return applyDecorators(
    HttpCode(HttpStatus.NO_CONTENT),
    ApiOperation({ summary }),
    ApiParam({ name: paramName, description: `${paramName.toUpperCase()}` }),
    ApiStandardResponse(204, `${summary} successfully`),
    ApiErrorResponse(404, 'Item not found'),
  );
}
