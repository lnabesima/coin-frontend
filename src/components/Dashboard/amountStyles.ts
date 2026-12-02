/**
 * Returns the Tailwind text color class for a signed cent value:
 * neutral zinc for zero, emerald for positive, rose for negative.
 */
export function getAmountColorClass(signedCents: number): string {
  if (signedCents === 0) {
    return 'text-zinc-400';
  }
  if (signedCents > 0) {
    return 'text-emerald-400';
  }
  return 'text-rose-400';
}
