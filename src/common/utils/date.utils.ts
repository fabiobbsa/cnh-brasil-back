/**
 * Date utility functions for handling date/time conversions
 * between frontend formats and Prisma DateTime/Date/Time types
 */

/**
 * Converts a date string (YYYY-MM-DD) to a JavaScript Date object
 * Used for @db.Date fields in Prisma
 * @param dateString - Date in format YYYY-MM-DD
 * @returns Date object
 */
export function parseDateString(dateString: string): Date {
  return new Date(dateString);
}

/**
 * Converts a time string (HH:MM or HH:MM:SS) to a JavaScript Date object
 * Used for @db.Time fields in Prisma
 * @param timeString - Time in format HH:MM or HH:MM:SS
 * @returns Date object with time set
 */
export function parseTimeString(timeString: string): Date {
  // For Time fields, we need to create a Date with just the time component
  // Prisma will extract the time part when storing to @db.Time
  const [hours, minutes, seconds = '00'] = timeString.split(':');
  const date = new Date();
  date.setHours(parseInt(hours, 10));
  date.setMinutes(parseInt(minutes, 10));
  date.setSeconds(parseInt(seconds, 10));
  date.setMilliseconds(0);
  return date;
}

/**
 * Converts a full ISO date-time string to a JavaScript Date object
 * Used for DateTime fields in Prisma
 * @param dateTimeString - Date-time in ISO-8601 format or YYYY-MM-DD
 * @returns Date object
 */
export function parseDateTimeString(dateTimeString: string): Date {
  return new Date(dateTimeString);
}

/**
 * Formats a Date object to YYYY-MM-DD string
 * @param date - Date object
 * @returns Date string in YYYY-MM-DD format
 */
export function formatDateOnly(date: Date): string {
  return date.toISOString().split('T')[0];
}

/**
 * Formats a Date object to HH:MM:SS string
 * @param date - Date object
 * @returns Time string in HH:MM:SS format
 */
export function formatTimeOnly(date: Date): string {
  return date.toISOString().split('T')[1].split('.')[0];
}
