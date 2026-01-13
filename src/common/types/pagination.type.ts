/**
 * Pagination query parameters
 */
export interface PaginationParams {
  /**
   * Page number (1-indexed)
   */
  page: number;

  /**
   * Number of items per page
   */
  limit: number;

  /**
   * Sort field
   */
  sortBy?: string;

  /**
   * Sort order
   */
  sortOrder?: 'ASC' | 'DESC';
}

/**
 * Pagination result
 */
export interface PaginationResult<T> {
  /**
   * Array of items
   */
  items: T[];

  /**
   * Pagination metadata
   */
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}
