/**
 * Standard API response structure
 */
export interface ApiResponse<T = any> {
  /**
   * Success status
   */
  success: boolean;

  /**
   * Response message
   */
  message?: string;

  /**
   * Response data
   */
  data?: T;

  /**
   * Error details (if any)
   */
  error?: {
    code?: string;
    details?: any;
  };
}

/**
 * Paginated API response structure
 */
export interface PaginatedApiResponse<T = any> extends ApiResponse<T[]> {
  /**
   * Pagination metadata
   */
  meta: PaginationMeta;
}

/**
 * Pagination metadata
 */
export interface PaginationMeta {
  /**
   * Current page number
   */
  page: number;

  /**
   * Number of items per page
   */
  limit: number;

  /**
   * Total number of items
   */
  total: number;

  /**
   * Total number of pages
   */
  totalPages: number;

  /**
   * Whether there is a next page
   */
  hasNextPage: boolean;

  /**
   * Whether there is a previous page
   */
  hasPreviousPage: boolean;
}
