/**
 * Database-related constants
 */
export const DATABASE_CONFIG = {
  /**
   * Default pagination limit
   */
  DEFAULT_PAGE_SIZE: 10,

  /**
   * Maximum pagination limit
   */
  MAX_PAGE_SIZE: 100,

  /**
   * Minimum pagination limit
   */
  MIN_PAGE_SIZE: 1,

  /**
   * Default page number
   */
  DEFAULT_PAGE: 1,
} as const;

/**
 * Database table names
 */
export const TABLE_NAMES = {
  USERS: 'users',
  // Add more table names as needed
} as const;
