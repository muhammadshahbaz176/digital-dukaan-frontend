/**
 * Formats Pakistani Rupees according to Digital Dukaan Design System:
 * "Rs. 14,250" (space after Rs., comma separators).
 */
export function formatPKR(amount: number | string, showDecimals = false): string {
  const num = typeof amount === 'string' ? Number(amount) : amount;
  if (!Number.isFinite(num)) {
    return 'Rs. 0';
  }
  const absFormatted = Math.abs(num).toLocaleString('en-PK', {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  });
  return num < 0 ? `-Rs. ${absFormatted}` : `Rs. ${absFormatted}`;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * Formats date as "02 Dec 2026" per Digital Dukaan voice & tone guidelines.
 */
export function formatDisplayDate(input: Date | string | number): string {
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  const day = String(date.getDate()).padStart(2, '0');
  const month = MONTHS[date.getMonth()] ?? '';
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}
