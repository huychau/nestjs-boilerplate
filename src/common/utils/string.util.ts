/**
 * String utility functions
 */
export class StringUtil {
  /**
   * Convert string to slug format
   * @param text - Text to slugify
   * @returns Slugified string
   * @example
   * StringUtil.slugify('Hello World!') // 'hello-world'
   */
  static slugify(text: string): string {
    return text
      .toString()
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-') // Replace spaces with -
      .replace(/[^\w-]+/g, '') // Remove all non-word chars
      .replace(/--+/g, '-') // Replace multiple - with single -
      .replace(/^-+/, '') // Trim - from start of text
      .replace(/-+$/, ''); // Trim - from end of text
  }

  /**
   * Capitalize first letter of string
   * @param text - Text to capitalize
   * @returns Capitalized string
   * @example
   * StringUtil.capitalize('hello') // 'Hello'
   */
  static capitalize(text: string): string {
    if (!text) return text;
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
  }

  /**
   * Capitalize first letter of each word
   * @param text - Text to capitalize
   * @returns Title cased string
   * @example
   * StringUtil.titleCase('hello world') // 'Hello World'
   */
  static titleCase(text: string): string {
    if (!text) return text;
    return text
      .toLowerCase()
      .split(' ')
      .map((word) => this.capitalize(word))
      .join(' ');
  }

  /**
   * Truncate string to specified length
   * @param text - Text to truncate
   * @param length - Maximum length
   * @param suffix - Suffix to add (default: '...')
   * @returns Truncated string
   * @example
   * StringUtil.truncate('Hello World', 5) // 'Hello...'
   */
  static truncate(text: string, length: number, suffix = '...'): string {
    if (!text || text.length <= length) return text;
    return text.substring(0, length).trim() + suffix;
  }

  /**
   * Remove all whitespace from string
   * @param text - Text to process
   * @returns String without whitespace
   * @example
   * StringUtil.removeWhitespace('Hello World') // 'HelloWorld'
   */
  static removeWhitespace(text: string): string {
    return text.replace(/\s/g, '');
  }

  /**
   * Check if string is empty or only whitespace
   * @param text - Text to check
   * @returns True if empty or whitespace
   * @example
   * StringUtil.isEmpty('   ') // true
   */
  static isEmpty(text: string | null | undefined): boolean {
    return !text || text.trim().length === 0;
  }
}
