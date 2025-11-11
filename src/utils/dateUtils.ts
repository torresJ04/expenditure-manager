/**
 * Utility functions for date handling without timezone issues
 */

/**
 * Parse a date string in YYYY-MM-DD format to a local Date object
 * Avoids timezone issues that occur with new Date("YYYY-MM-DD")
 * 
 * @param dateString Date in format "YYYY-MM-DD"
 * @returns Date object in local timezone
 */
export function parseLocalDate(dateString: string): Date {
  const [year, month, day] = dateString.split('-').map(Number)
  return new Date(year, month - 1, day)
}

/**
 * Format a date string (YYYY-MM-DD) directly to a formatted string
 * without timezone conversion
 * 
 * @param dateString Date in format "YYYY-MM-DD"
 * @param formatStr Format string (e.g., 'PPP', 'dd/MM/yyyy')
 * @param options Options for date-fns format function
 * @returns Formatted date string
 */
export function formatLocalDate(
  dateString: string,
  formatStr: string,
  options?: any
): string {
  const date = parseLocalDate(dateString)
  const { format } = require('date-fns')
  return format(date, formatStr, options)
}

