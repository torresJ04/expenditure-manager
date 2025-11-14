import { RecurrenceFrequency } from '../types'
import { parseLocalDate } from './dateUtils'
import { format, addDays, addWeeks, addMonths, isBefore, isAfter } from 'date-fns'

export interface RecurrenceConfig {
  frequency: RecurrenceFrequency
  interval: number // Every N days/weeks/months
  dayOfWeek?: number // For weekly (0=Sunday, 6=Saturday)
  daysOfMonth?: number[] // For monthly (e.g., [1, 15] for 2x per month)
  endDate?: string // When to stop (YYYY-MM-DD)
}

/**
 * Calculate the next occurrence date based on recurrence config
 */
export function calculateNextOccurrence(
  currentDate: Date,
  config: RecurrenceConfig
): Date | null {
  let nextDate: Date

  switch (config.frequency) {
    case 'daily':
      nextDate = addDays(currentDate, config.interval)
      break

    case 'weekly':
      nextDate = addWeeks(currentDate, config.interval)
      break

    case 'monthly':
      if (config.daysOfMonth && config.daysOfMonth.length > 0) {
        // Multiple times per month
        nextDate = calculateNextMonthlyMultiple(currentDate, config.daysOfMonth)
      } else {
        // Simple monthly
        nextDate = addMonths(currentDate, config.interval)
      }
      break

    default:
      return null
  }

  // Check if we've passed the end date
  if (config.endDate) {
    const endDate = parseLocalDate(config.endDate)
    if (isAfter(nextDate, endDate)) {
      return null
    }
  }

  return nextDate
}

/**
 * Calculate next occurrence for monthly with multiple days
 * Example: Days [1, 15] - if current is 5th, next is 15th same month
 *                        - if current is 20th, next is 1st next month
 */
function calculateNextMonthlyMultiple(
  currentDate: Date,
  daysOfMonth: number[]
): Date {
  const currentDay = currentDate.getDate()
  const sortedDays = [...daysOfMonth].sort((a, b) => a - b)

  // Find next day in current month
  const nextDayThisMonth = sortedDays.find(day => day > currentDay)

  if (nextDayThisMonth) {
    // Use next day in current month
    return new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      nextDayThisMonth
    )
  } else {
    // Use first day in next month
    const nextMonth = currentDate.getMonth() + 1
    const nextYear = nextMonth > 11 ? currentDate.getFullYear() + 1 : currentDate.getFullYear()
    const adjustedMonth = nextMonth > 11 ? 0 : nextMonth

    return new Date(nextYear, adjustedMonth, sortedDays[0])
  }
}

/**
 * Generate all occurrences for a recurring transaction within a date range
 * Useful for displaying future transactions
 */
export function generateOccurrences(
  startDate: string,
  config: RecurrenceConfig,
  maxOccurrences: number = 12
): string[] {
  const dates: string[] = []
  let currentDate = parseLocalDate(startDate)
  dates.push(startDate)

  for (let i = 0; i < maxOccurrences - 1; i++) {
    const nextDate = calculateNextOccurrence(currentDate, config)
    if (!nextDate) break

    dates.push(format(nextDate, 'yyyy-MM-dd'))
    currentDate = nextDate
  }

  return dates
}

/**
 * Get human-readable description of recurrence
 */
export function getRecurrenceDescription(
  config: RecurrenceConfig,
  language: string
): string {
  const isPtBR = language === 'pt-BR'

  if (config.frequency === 'daily') {
    if (config.interval === 1) {
      return isPtBR ? 'Diariamente' : 'Daily'
    }
    return isPtBR
      ? `A cada ${config.interval} dias`
      : `Every ${config.interval} days`
  }

  if (config.frequency === 'weekly') {
    const dayNames = isPtBR
      ? ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']
      : ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

    const dayName = config.dayOfWeek !== undefined ? dayNames[config.dayOfWeek] : ''

    if (config.interval === 1) {
      return isPtBR
        ? `Semanalmente${dayName ? ` (${dayName})` : ''}`
        : `Weekly${dayName ? ` (${dayName})` : ''}`
    }
    return isPtBR
      ? `A cada ${config.interval} semanas${dayName ? ` (${dayName})` : ''}`
      : `Every ${config.interval} weeks${dayName ? ` (${dayName})` : ''}`
  }

  if (config.frequency === 'monthly') {
    if (config.daysOfMonth && config.daysOfMonth.length > 0) {
      const daysStr = config.daysOfMonth.join(', ')
      return isPtBR
        ? `Mensalmente nos dias ${daysStr}`
        : `Monthly on days ${daysStr}`
    }

    if (config.interval === 1) {
      return isPtBR ? 'Mensalmente' : 'Monthly'
    }
    return isPtBR
      ? `A cada ${config.interval} meses`
      : `Every ${config.interval} months`
  }

  return ''
}

/**
 * Get the day of week from a date string
 */
export function getDayOfWeek(dateString: string): number {
  return parseLocalDate(dateString).getDay()
}

/**
 * Get the day of month from a date string
 */
export function getDayOfMonth(dateString: string): number {
  return parseLocalDate(dateString).getDate()
}

