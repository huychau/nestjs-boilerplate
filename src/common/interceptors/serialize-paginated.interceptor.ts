import { UseInterceptors, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { plainToInstance, ClassConstructor } from 'class-transformer';
import { PaginatedResult } from '@/common/types/paginated-result.type';

/**
 * Decorator to serialize paginated responses
 * Applies DTO transformation to items in the data array while preserving pagination structure
 */
export function SerializePaginated<T>(dto: ClassConstructor<T>) {
  return UseInterceptors(new SerializePaginatedInterceptor(dto));
}

export class SerializePaginatedInterceptor<T> implements NestInterceptor {
  constructor(private dto: ClassConstructor<T>) {}

  intercept(context: ExecutionContext, handler: CallHandler): Observable<PaginatedResult<T>> {
    return handler.handle().pipe(
      map((response: PaginatedResult<unknown>) => {
        // If response has data array and meta.pagination, serialize the data items
        if (response?.data && Array.isArray(response.data) && response.meta?.pagination) {
          return {
            ...response,
            data: response.data.map((item: unknown) =>
              plainToInstance(this.dto, item, {
                excludeExtraneousValues: true,
              }),
            ),
          } as PaginatedResult<T>;
        }
        return response as PaginatedResult<T>;
      }),
    );
  }
}
