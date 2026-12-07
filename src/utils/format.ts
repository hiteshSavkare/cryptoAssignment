/** USD display; `compact` uses B/M suffixes for large values (e.g. market cap). */
export function formatUsd(value: number | null | undefined, compact = false): string {
  if (value == null || Number.isNaN(value)) {
    return '—';
  }
  const amount = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (compact && amount >= 1_000_000_000) {
    return `${sign}$${(amount / 1_000_000_000).toFixed(2)}B`;
  }
  if (compact && amount >= 1_000_000) {
    return `${sign}$${(amount / 1_000_000).toFixed(2)}M`;
  }
  if (amount >= 1) {
    return `${sign}$${amount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: amount < 100 ? 4 : 2,
    })}`;
  }
  return `${sign}$${amount.toFixed(6)}`;
}

export function formatPercent(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) {
    return '—';
  }
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
}

export function formatSupply(value: number | null | undefined): string {
  if (value == null) {
    return '—';
  }
  return value.toLocaleString('en-US', { maximumFractionDigits: 0 });
}

/** Green/red/gray for 24h change labels. */
export function percentColor(
  value: number | null | undefined,
  up = '#0F7B3F',
  down = '#C42B30',
  neutral = '#5A5F70',
): string {
  if (value == null) {
    return neutral;
  }
  return value >= 0 ? up : down;
}