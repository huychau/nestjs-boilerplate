import { applyDecorators, Type } from '@nestjs/common';
import { ApiResponse, ApiExtraModels, getSchemaPath } from '@nestjs/swagger';
import { ApiResponseDto, PaginatedApiResponseDto } from '@/common/dto';

/**
 * Decorator for standard API response documentation
 * @param status - HTTP status code
 * @param description - Response description
 * @param dataType - Type of the response data
 * @example
 * @ApiStandardResponse(200, 'User retrieved successfully', UserResponseDto)
 */
export const ApiStandardResponse = <TModel extends Type<any>>(
  status: number,
  description?: string,
  dataType?: TModel,
) => {
  if (!dataType) {
    return applyDecorators(
      ApiResponse({
        status,
        description,
        schema: {
          allOf: [
            { $ref: getSchemaPath(ApiResponseDto) },
            {
              properties: {
                success: { type: 'boolean', example: true },
                message: { type: 'string', example: description },
              },
            },
          ],
        },
      }),
    );
  }

  return applyDecorators(
    ApiExtraModels(ApiResponseDto, dataType),
    ApiResponse({
      status,
      description,
      schema: {
        allOf: [
          { $ref: getSchemaPath(ApiResponseDto) },
          {
            properties: {
              success: { type: 'boolean', example: true },
              message: { type: 'string', example: description },
              data: { $ref: getSchemaPath(dataType) },
            },
          },
        ],
      },
    }),
  );
};

/**
 * Decorator for paginated API response documentation
 * @param status - HTTP status code
 * @param description - Response description
 * @param dataType - Type of the response data items
 * @example
 * @ApiPaginatedResponse(200, 'Users retrieved successfully', UserResponseDto)
 */
export const ApiPaginatedResponse = <TModel extends Type<any>>(
  status: number,
  description?: string,
  dataType?: TModel,
) => {
  const models = dataType ? [PaginatedApiResponseDto, dataType] : [PaginatedApiResponseDto];
  const dataSchema = dataType
    ? {
        type: 'array',
        items: { $ref: getSchemaPath(dataType) },
      }
    : { type: 'array' };

  return applyDecorators(
    ApiExtraModels(...models),
    ApiResponse({
      status,
      description,
      schema: {
        allOf: [
          { $ref: getSchemaPath(PaginatedApiResponseDto) },
          {
            properties: {
              success: { type: 'boolean', example: true },
              message: { type: 'string', example: description },
              data: dataSchema,
              meta: {
                type: 'object',
                properties: {
                  pagination: {
                    type: 'object',
                    properties: {
                      total: { type: 'number', example: 100 },
                      limit: { type: 'number', example: 10 },
                      offset: { type: 'number', example: 0 },
                    },
                  },
                },
              },
            },
          },
        ],
      },
    }),
  );
};

/**
 * Decorator for error API response documentation
 * @param status - HTTP status code
 * @param description - Error description
 * @example
 * @ApiErrorResponse(404, 'User not found')
 * @ApiErrorResponse(400, 'Invalid input data')
 */
export const ApiErrorResponse = (status: number, description: string) => {
  return applyDecorators(
    ApiExtraModels(ApiResponseDto),
    ApiResponse({
      status,
      description,
      schema: {
        allOf: [
          { $ref: getSchemaPath(ApiResponseDto) },
          {
            properties: {
              success: { type: 'boolean', example: false },
              message: { type: 'string', example: description },
              error: {
                type: 'object',
                properties: {
                  code: { type: 'string', example: 'ERROR_CODE' },
                  details: { type: 'object' },
                },
              },
            },
          },
        ],
      },
    }),
  );
};

/**
 * Decorator for array API response documentation
 * @param status - HTTP status code
 * @param description - Response description
 * @param dataType - Type of the response data items
 * @example
 * @ApiListResponse(200, 'Users retrieved successfully', UserResponseDto)
 */
export const ApiListResponse = <TModel extends Type<any>>(status: number, description?: string, dataType?: TModel) => {
  const models = dataType ? [ApiResponseDto, dataType] : [ApiResponseDto];
  const dataSchema = dataType
    ? {
        type: 'array',
        items: { $ref: getSchemaPath(dataType) },
      }
    : { type: 'array' };

  return applyDecorators(
    ApiExtraModels(...models),
    ApiResponse({
      status,
      description,
      schema: {
        allOf: [
          { $ref: getSchemaPath(ApiResponseDto) },
          {
            properties: {
              success: { type: 'boolean', example: true },
              message: { type: 'string', example: description },
              data: dataSchema,
            },
          },
        ],
      },
    }),
  );
};
