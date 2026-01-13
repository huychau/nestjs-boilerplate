import { Repository, ObjectLiteral, FindOptionsWhere, FindOptionsOrder } from 'typeorm';
import { PaginationDto } from '@/common/dto/pagination.dto';
import { PaginatedResult } from '@/common/types/paginated-result.type';

/**
 * Base service class with common CRUD operations
 * Extend this class in your service to inherit pagination and other common methods
 */
export abstract class BaseService<T extends ObjectLiteral> {
  constructor(protected readonly repository: Repository<T>) {}

  /**
   * Find all entities without pagination
   * @param where - Optional filter conditions
   * @param order - Optional ordering
   * @returns Array of entities
   */
  async findAll(where?: FindOptionsWhere<T> | FindOptionsWhere<T>[], order?: FindOptionsOrder<T>): Promise<T[]> {
    return await this.repository.find({
      where,
      order,
    });
  }

  /**
   * Find all entities with pagination
   * @param paginationDto - Pagination parameters (limit, offset, sortBy, sortOrder)
   * @param where - Optional filter conditions
   * @returns Paginated result with data and metadata
   */
  async findAllPaginated(
    paginationDto: PaginationDto,
    where?: FindOptionsWhere<T> | FindOptionsWhere<T>[],
  ): Promise<PaginatedResult<T>> {
    const { limit, offset, sortBy, sortOrder } = paginationDto;

    // Build order object
    const order: FindOptionsOrder<T> = sortBy
      ? ({ [sortBy]: sortOrder } as FindOptionsOrder<T>)
      : ({} as FindOptionsOrder<T>);

    const [data, total] = await this.repository.findAndCount({
      where,
      take: limit,
      skip: offset,
      order,
    });

    return {
      data,
      meta: {
        pagination: {
          total,
          limit,
          offset,
        },
      },
    };
  }
}
