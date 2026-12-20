/**
 * Parse a currency string like "$29.99" or "Item total: $39.98" into a number.
 */
export function parsePrice(text: string): number {
  const match = text.match(/\$(\d+(?:\.\d{1,2})?)/);
  if (!match) {
    throw new Error(`Unable to parse currency amount from: "${text}"`);
  }
  return Number.parseFloat(match[1]);
}

/**
 * Round a currency calculation to 2 decimal places (half-up).
 */
export function roundCurrency(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

/**
 * Build a clean, filesystem-safe attachment name containing the test title and UTC timestamp.
 */
export function buildScreenshotAttachmentName(testTitle: string, date: Date = new Date()): string {
  const sanitizedTitle = testTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);

  const timestamp = date.toISOString().replace(/[:.]/g, '-');
  return `failure-${sanitizedTitle}-${timestamp}`;
}
