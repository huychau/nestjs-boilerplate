/**
 * Date utility functions
 */
export class DateUtil {
  /**
   * Format date to ISO string
   * @param date - Date to format
   * @returns ISO string
   */
  static toISOString(date: Date): string {
    return date.toISOString();
  }

  /**
   * Format date to readable string
   * @param date - Date to format
   * @param locale - Locale (default: 'en-US')
   * @returns Formatted date string
   * @example
   * DateUtil.toReadableString(new Date()) // 'November 26, 2025'
   */
  static toReadableString(date: Date, locale = 'en-US'): string {
    return date.toLocaleDateString(locale, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }

  /**
   * Format date to readable date and time string
   * @param date - Date to format
   * @param locale - Locale (default: 'en-US')
   * @returns Formatted date and time string
   * @example
   * DateUtil.toReadableDateTime(new Date()) // 'November 26, 2025, 3:30 PM'
   */
  static toReadableDateTime(date: Date, locale = 'en-US'): string {
    return date.toLocaleString(locale, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
    });
  }

  /**
   * Add days to date
   * @param date - Base date
   * @param days - Number of days to add
   * @returns New date
   */
  static addDays(date: Date, days: number): Date {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  }

  /**
   * Add hours to date
   * @param date - Base date
   * @param hours - Number of hours to add
   * @returns New date
   */
  static addHours(date: Date, hours: number): Date {
    const result = new Date(date);
    result.setHours(result.getHours() + hours);
    return result;
  }

  /**
   * Check if date is in the past
   * @param date - Date to check
   * @returns True if date is in the past
   */
  static isPast(date: Date): boolean {
    return date < new Date();
  }

  /**
   * Check if date is in the future
   * @param date - Date to check
   * @returns True if date is in the future
   */
  static isFuture(date: Date): boolean {
    return date > new Date();
  }

  /**
   * Get difference in days between two dates
   * @param date1 - First date
   * @param date2 - Second date
   * @returns Number of days difference
   */
  static getDaysDifference(date1: Date, date2: Date): number {
    const diffTime = Math.abs(date2.getTime() - date1.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  /**
   * Get start of day
   * @param date - Date
   * @returns Date at start of day (00:00:00)
   */
  static startOfDay(date: Date): Date {
    const result = new Date(date);
    result.setHours(0, 0, 0, 0);
    return result;
  }

  /**
   * Get end of day
   * @param date - Date
   * @returns Date at end of day (23:59:59)
   */
  static endOfDay(date: Date): Date {
    const result = new Date(date);
    result.setHours(23, 59, 59, 999);
    return result;
  }
}
