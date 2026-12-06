/**
 * Prices are shown in Indian rupees. The parts catalog keeps its prices in US dollars (the typical single-unit prices
 * its sources list), and they are converted here at one fixed rate, so every price in the app is an estimate.
 */
export const INR_PER_USD = 84;

/** Rupees for a US-dollar amount, rounded to whole rupees. */
export function toInr(usd: number): number {
  return Math.round(usd * INR_PER_USD);
}

/** A US-dollar amount as rupees with Indian digit grouping, e.g. 1234.5 -> "₹1,03,698". */
export function formatInr(usd: number): string {
  return `₹${toInr(usd).toLocaleString('en-IN')}`;
}
