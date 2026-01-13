import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiResponseDto } from '@/common/dto';

/**
 * Transform interceptor
 * Wraps all responses in standard API response format
 */
@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, ApiResponseDto<T>> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<ApiResponseDto<T>> {
    return next.handle().pipe(
      map((data: T | ApiResponseDto<T>) => {
        // If data is already wrapped in ApiResponseDto format, return it as is
        // This handles cases like PaginatedResult which already has the correct structure
        if (
          data &&
          typeof data === 'object' &&
          'data' in data &&
          'meta' in data &&
          (data as { meta?: { pagination?: unknown } }).meta?.pagination
        ) {
          return data as ApiResponseDto<T>;
        }

        // Otherwise, wrap the data in ApiResponseDto
        return {
          success: true,
          message: 'Request successful',
          data: data as T,
        };
      }),
    );
  }
}
