// Filtering, sorting, and summary aggregation for Black Friday deals.

import { calcDiscountPct, calcSavings, getVerdictMeta } from './format.js';

export function uniqueValues(deals, key) {
  return [...new Set(deals.map((d) => d[key]).filter(Boolean))].sort((a, b) => a.localeCompare(b));
}

export function applyFilters(deals, state, savedIds) {
  const query = (state.query ?? '').trim().toLowerCase();
  const minDiscount = Number(state.minDiscount ?? 0);

  return deals.filter((deal) => {
    if (state.onlySaved && !savedIds.has(deal.id)) return false;
    if (state.category && state.category !== 'all' && deal.category !== state.category) return false;
    if (state.store && state.store !== 'all' && deal.store !== state.store) return false;
    if (state.verdict && state.verdict !== 'all' && deal.verdict !== state.verdict) return false;
    if (minDiscount > 0 && calcDiscountPct(deal) < minDiscount) return false;

    if (query) {
      const haystack = `${deal.title} ${deal.store} ${deal.category} ${deal.source} ${deal.evidence}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}

export function sortDeals(deals, sortBy) {
  const copy = [...deals];
  copy.sort((a, b) => {
    if (sortBy === 'discount') {
      return calcDiscountPct(b) - calcDiscountPct(a) || calcSavings(b) - calcSavings(a);
    }
    if (sortBy === 'savings') {
      return calcSavings(b) - calcSavings(a) || calcDiscountPct(b) - calcDiscountPct(a);
    }
    if (sortBy === 'price-asc') {
      return a.price - b.price || calcDiscountPct(b) - calcDiscountPct(a);
    }
    if (sortBy === 'recent') {
      return new Date(b.checked).getTime() - new Date(a.checked).getTime();
    }
    // Default: 'signal' — highest deal verdict + discount percentage
    const rankDiff = getVerdictMeta(b.verdict).rank - getVerdictMeta(a.verdict).rank;
    if (rankDiff !== 0) return rankDiff;
    return calcDiscountPct(b) - calcDiscountPct(a);
  });
  return copy;
}

export function summarizeDeals(deals) {
  if (!deals.length) {
    return { count: 0, avgDiscount: 0, topSavings: 0, allTimeLows: 0 };
  }
  let discountSum = 0;
  let topSavings = 0;
  let allTimeLows = 0;
  for (const d of deals) {
    discountSum += calcDiscountPct(d);
    const saved = calcSavings(d);
    if (saved > topSavings) topSavings = saved;
    if (d.verdict === 'all-time-low') allTimeLows += 1;
  }
  return {
    count: deals.length,
    avgDiscount: Math.round(discountSum / deals.length),
    topSavings,
    allTimeLows,
  };
}
