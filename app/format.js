// Formatting and math helpers for prices, discounts, timestamps, and deal-quality signals.

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
}

export function formatUsd(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return '$0';
  const hasCents = Math.round(num * 100) % 100 !== 0;
  return num.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: 2,
  });
}

export function calcSavings(deal) {
  return Math.max(0, Number((deal.was - deal.price).toFixed(2)));
}

export function calcDiscountPct(deal) {
  if (!deal.was || deal.was <= 0) return 0;
  return Math.round(((deal.was - deal.price) / deal.was) * 100);
}

export function formatCheckedTime(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Unknown';
  const formatted = date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'UTC',
  });
  return `${formatted} UTC`;
}

const VERDICT_META = {
  'all-time-low': {
    label: 'New All-Time Low',
    shortLabel: 'All-Time Low',
    tone: 'low',
    rank: 4,
  },
  strong: {
    label: 'Strong Deal',
    shortLabel: 'Strong Deal',
    tone: 'strong',
    rank: 3,
  },
  good: {
    label: 'Good Deal',
    shortLabel: 'Good Deal',
    tone: 'good',
    rank: 2,
  },
  routine: {
    label: 'Routine Sale',
    shortLabel: 'Routine Sale',
    tone: 'routine',
    rank: 1,
  },
};

export function getVerdictMeta(verdict) {
  return VERDICT_META[verdict] ?? VERDICT_META.good;
}
