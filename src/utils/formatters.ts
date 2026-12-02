import { tz } from '@date-fns/tz';
import { format, isSameDay, subDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const utc = tz('UTC');

/**
 * Asserts that the given input represents a valid Date instance or parseable date string,
 * returning the parsed Date instance.
 * Throws RangeError if the date is invalid or unparseable.
 */
function assertValidDate(dateInput: Date | string): Date {
  if (dateInput instanceof Date && !Number.isNaN(dateInput.getTime())) {
    return dateInput;
  }

  const parsed =
    typeof dateInput === 'string' && dateInput.trim().length > 0 ? new Date(dateInput) : null;

  if (parsed && !Number.isNaN(parsed.getTime())) {
    return parsed;
  }

  throw new RangeError(`Invalid date: received "${dateInput}"`);
}

const brlCurrencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

/**
 * Converts a currency amount in reais to integer cents (e.g. 150.5 -> 15050).
 * Normalizes -0 to 0. Throws TypeError for non-finite or NaN inputs.
 */
export function toCents(amount: number): number {
  if (!Number.isFinite(amount)) {
    throw new TypeError(`Invalid currency amount: expected a finite number, received ${amount}`);
  }

  return Math.round(amount * 100) || 0;
}

export interface FormatCurrencyOptions {
  signed?: boolean;
}

/**
 * Formats a numeric value into Brazilian Real (BRL) currency format (e.g. "R$ 150,50").
 * When `options.signed` is true, prefixes positive amounts with "+ ", negative amounts
 * with "- ", and returns neutral "R$ 0,00" for values rounding to zero cents.
 * Throws TypeError for non-finite or NaN inputs.
 */
export function formatCurrency(amount: number, options?: FormatCurrencyOptions): string {
  if (!Number.isFinite(amount)) {
    throw new TypeError(`Invalid currency amount: expected a finite number, received ${amount}`);
  }

  if (!options?.signed) {
    return brlCurrencyFormatter.format(amount);
  }

  const cents = toCents(amount);
  if (cents === 0) {
    return brlCurrencyFormatter.format(0);
  }

  const formatted = brlCurrencyFormatter.format(Math.abs(amount));
  return cents > 0 ? `+ ${formatted}` : `- ${formatted}`;
}

/**
 * Returns a UTC calendar date key ("YYYY-MM-DD") for consistent day-level grouping.
 * Throws RangeError for invalid dates.
 */
export function toUtcDateKey(dateInput: Date | string): string {
  const date = assertValidDate(dateInput);
  return format(date, 'yyyy-MM-dd', { in: utc });
}

/**
 * Formats a date into localized "DD/MM/YYYY" format in UTC.
 * Throws RangeError for invalid dates.
 */
export function formatDate(dateInput: Date | string): string {
  const date = assertValidDate(dateInput);
  return format(date, 'dd/MM/yyyy', { in: utc });
}

/**
 * Formats a date header with smart relative labels:
 * - "Hoje" for current calendar day
 * - "Ontem" for the previous calendar day
 * - "DD de [mês] de AAAA" for earlier dates (e.g. "24 de setembro de 2026")
 * Throws RangeError for invalid dates.
 */
export function formatDayHeader(
  dateInput: Date | string,
  referenceDate: Date | string = new Date(),
): string {
  const targetDate = assertValidDate(dateInput);
  const refDate = assertValidDate(referenceDate);

  if (isSameDay(targetDate, refDate, { in: utc })) {
    return 'Hoje';
  }

  const yesterday = subDays(refDate, 1, { in: utc });
  if (isSameDay(targetDate, yesterday, { in: utc })) {
    return 'Ontem';
  }

  return format(targetDate, "d 'de' MMMM 'de' yyyy", { locale: ptBR, in: utc });
}

/**
 * Formats a month into a capitalized title header in UTC (e.g. "Setembro de 2026").
 * Throws RangeError for invalid dates.
 */
export function formatMonthHeader(dateInput: Date | string): string {
  const date = assertValidDate(dateInput);

  const formatted = format(date, "MMMM 'de' yyyy", {
    locale: ptBR,
    in: utc,
  });
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}
