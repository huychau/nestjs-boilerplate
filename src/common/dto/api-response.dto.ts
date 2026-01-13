import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationMeta } from '@/common/types';

/**
 * Standard API response DTO
 */
export class ApiResponseDto<T = any> {
  @ApiProperty({
    description: 'Success status',
    example: true,
  })
  success: boolean;

  @ApiPropertyOptional({
    description: 'Response message',
    example: 'Operation completed successfully',
  })
  message?: string;

  @ApiPropertyOptional({
    description: 'Response data',
  })
  data?: T;

  @ApiPropertyOptional({
    description: 'Error details',
  })
  error?: {
    code?: string;
    details?: any;
  };

  constructor(partial: Partial<ApiResponseDto<T>>) {
    Object.assign(this, partial);
  }

  /**
   * Create a success response
   */
  static success<T>(data: T, message = 'Success'): ApiResponseDto<T> {
    return new ApiResponseDto({
      success: true,
      message,
      data,
    });
  }

  /**
   * Create an error response
   */
  static error(message: string, code?: string, details?: any): ApiResponseDto {
    return new ApiResponseDto({
      success: false,
      message,
      error: {
        code,
        details,
      },
    });
  }
}

/**
 * Paginated API response DTO
 */
export class PaginatedApiResponseDto<T = any> extends ApiResponseDto<T[]> {
  @ApiProperty({
    description: 'Pagination metadata',
  })
  meta: PaginationMeta;

  constructor(partial: Partial<PaginatedApiResponseDto<T>>) {
    super(partial);
    this.meta = partial.meta!;
  }

  /**
   * Create a paginated success response
   */
  static paginated<T>(items: T[], meta: PaginationMeta, message = 'Success'): PaginatedApiResponseDto<T> {
    return new PaginatedApiResponseDto({
      success: true,
      message,
      data: items,
      meta,
    });
  }
}
