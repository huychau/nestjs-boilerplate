import { PaginationMeta } from '@/common/types';

/**
 * Pagination utility functions
 */
export class PaginationUtil {
  /**
   * Calculate pagination metadata
   * @param total - Total number of items
   * @param page - Current page number
   * @param limit - Items per page
   * @returns Pagination metadata
   */
  static calculateMeta(total: number, page: number, limit: number): PaginationMeta {
    const totalPages = Math.ceil(total / limit);

    return {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    };
  }

  /**
   * Calculate skip value for database query
   * @param page - Page number (1-indexed)
   * @param limit - Items per page
   * @returns Number of items to skip
   */
  static calculateSkip(page: number, limit: number): number {
    return (page - 1) * limit;
  }

  /**
   * Validate pagination parameters
   * @param page - Page number
   * @param limit - Items per page
   * @param maxLimit - Maximum allowed limit
   * @returns Validated parameters
   */
  static validateParams(page: number, limit: number, maxLimit = 100): { page: number; limit: number } {
    const validatedPage = Math.max(1, Math.floor(page));
    const validatedLimit = Math.min(maxLimit, Math.max(1, Math.floor(limit)));

    return {
      page: validatedPage,
      limit: validatedLimit,
    };
  }
}
