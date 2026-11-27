// Pure view rendering functions for MarkdownIndex deal list, filters, and deal detail pages.

import {
  calcDiscountPct,
  calcSavings,
  escapeHtml,
  formatCheckedTime,
  formatUsd,
  getVerdictMeta,
} from './format.js';

export function renderSummaryStrip(summary, filteredCount, totalCount) {
  return `<section class="hero-strip" aria-label="Deal summary">
    <div class="hero-copy">
      <h1>Verified Black Friday 2026 Deals</h1>
      <p>Real prices checked on Nov 27, 2026 against live store pages and editorial trackers. Every deal carries an honest verdict separating true all-time lows from routine sales.</p>
    </div>
    <dl class="stats-grid">
      <div class="stat-box">
        <dt>Showing</dt>
        <dd>${filteredCount} / ${totalCount}</dd>
      </div>
      <div class="stat-box">
        <dt>All-Time Lows</dt>
        <dd class="accent-low">${summary.allTimeLows}</dd>
      </div>
      <div class="stat-box">
        <dt>Avg Discount</dt>
        <dd>${summary.avgDiscount}% off</dd>
      </div>
      <div class="stat-box">
        <dt>Top Savings</dt>
        <dd class="accent-green">${formatUsd(summary.topSavings)}</dd>
      </div>
    </dl>
  </section>`;
}

export function renderFilters(categories, stores, state) {
  const catPills = ['all', ...categories]
    .map((cat) => {
      const active = state.category === cat ? 'is-active' : '';
      const label = cat === 'all' ? 'All Categories' : cat;
      return `<button type="button" class="pill ${active}" data-filter-category="${escapeHtml(cat)}">${escapeHtml(label)}</button>`;
    })
    .join('');

  const storeOpts = ['all', ...stores]
    .map((st) => {
      const sel = state.store === st ? 'selected' : '';
      const label = st === 'all' ? 'All stores' : st;
      return `<option value="${escapeHtml(st)}" ${sel}>${escapeHtml(label)}</option>`;
    })
    .join('');

  const discountOpts = [
    [0, 'Any discount'],
    [15, '15%+ off'],
    [25, '25%+ off'],
    [40, '40%+ off'],
    [50, '50%+ off'],
  ]
    .map(([val, label]) => `<option value="${val}" ${Number(state.minDiscount) === val ? 'selected' : ''}>${label}</option>`)
    .join('');

  const verdictOpts = [
    ['all', 'All verdicts'],
    ['all-time-low', 'New All-Time Low'],
    ['strong', 'Strong Deal'],
    ['good', 'Good Deal'],
    ['routine', 'Routine Sale'],
  ]
    .map(([val, label]) => `<option value="${val}" ${state.verdict === val ? 'selected' : ''}>${label}</option>`)
    .join('');

  const sortOpts = [
    ['signal', 'Best Deal Signal'],
    ['discount', 'Biggest % Off'],
    ['savings', 'Biggest $ Saved'],
    ['price-asc', 'Lowest Price'],
    ['recent', 'Most Recently Checked'],
  ]
    .map(([val, label]) => `<option value="${val}" ${state.sort === val ? 'selected' : ''}>${label}</option>`)
    .join('');

  return `<section class="controls" aria-label="Search and filters">
    <div class="controls-top">
      <label class="search-field">
        <span class="sr-only">Search deals</span>
        <input id="search-input" type="search" value="${escapeHtml(state.query)}" placeholder="Search product, store, category, or evidence…">
      </label>
      <div class="select-group">
        <label class="select-wrap">
          <span>Store</span>
          <select id="store-select">${storeOpts}</select>
        </label>
        <label class="select-wrap">
          <span>Discount</span>
          <select id="discount-select">${discountOpts}</select>
        </label>
        <label class="select-wrap">
          <span>Verdict</span>
          <select id="verdict-select">${verdictOpts}</select>
        </label>
        <label class="select-wrap">
          <span>Sort</span>
          <select id="sort-select">${sortOpts}</select>
        </label>
      </div>
    </div>
    <div class="category-pills" role="group" aria-label="Category filter">
      ${catPills}
      <button type="button" class="pill reset-pill" id="reset-filters">Reset</button>
    </div>
  </section>`;
}

export function renderDealCard(deal, isSaved) {
  const pct = calcDiscountPct(deal);
  const savedAmt = calcSavings(deal);
  const verdict = getVerdictMeta(deal.verdict);

  return `<article class="deal-card">
    <div class="card-meta">
      <span class="badge badge-category">${escapeHtml(deal.category)}</span>
      <span class="badge badge-store">${escapeHtml(deal.store)}</span>
      <span class="badge badge-verdict tone-${verdict.tone}">${escapeHtml(verdict.shortLabel)}</span>
    </div>

    <h2 class="card-title">
      <a href="#/deal/${encodeURIComponent(deal.id)}">${escapeHtml(deal.title)}</a>
    </h2>

    <div class="price-row">
      <strong class="sale-price">${formatUsd(deal.price)}</strong>
      <s class="was-price">${formatUsd(deal.was)}</s>
      <span class="pct-pill">-${pct}%</span>
      <span class="save-amt">Save ${formatUsd(savedAmt)}</span>
    </div>

    <p class="evidence-note">
      <strong>Why:</strong> ${escapeHtml(deal.evidence)}
    </p>

    <p class="condition-note">${escapeHtml(deal.condition)}</p>

    <div class="card-footer">
      <div class="check-meta">
        <span>Checked ${escapeHtml(formatCheckedTime(deal.checked))}</span>
        <span>Source: ${escapeHtml(deal.source)}</span>
      </div>
      <div class="card-actions">
        <button type="button" class="btn-save ${isSaved ? 'is-saved' : ''}" data-save-id="${escapeHtml(deal.id)}" aria-pressed="${isSaved ? 'true' : 'false'}">
          ${isSaved ? 'Saved' : 'Save'}
        </button>
        <a class="btn-store" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener noreferrer">
          Shop ${escapeHtml(deal.store)} &rarr;
        </a>
      </div>
    </div>
  </article>`;
}

export function renderDealGrid(deals, savedIds) {
  if (!deals.length) {
    return `<div class="empty-state">
      <h2>No deals match your filters</h2>
      <p>Try clearing your search query or lowering the minimum discount threshold.</p>
    </div>`;
  }
  return `<section class="deals-grid" aria-label="Deals list">
    ${deals.map((d) => renderDealCard(d, savedIds.has(d.id))).join('')}
  </section>`;
}

export function renderListPage({ allDeals, filteredDeals, categories, stores, state, summary, savedIds }) {
  return [
    state.onlySaved
      ? `<div class="saved-banner">Showing your saved shortlist (${filteredDeals.length}). <a href="#/">View all verified deals</a></div>`
      : '',
    renderSummaryStrip(summary, filteredDeals.length, allDeals.length),
    renderFilters(categories, stores, state),
    `<div id="deals-container">${renderDealGrid(filteredDeals, savedIds)}</div>`,
  ].join('');
}

export function renderDetailPage(deal, isSaved) {
  const pct = calcDiscountPct(deal);
  const savedAmt = calcSavings(deal);
  const verdict = getVerdictMeta(deal.verdict);

  return `<article class="detail-page">
    <p class="breadcrumb"><a href="#/">&larr; Back to all Black Friday deals</a></p>

    <div class="detail-header">
      <div class="card-meta">
        <span class="badge badge-category">${escapeHtml(deal.category)}</span>
        <span class="badge badge-store">${escapeHtml(deal.store)}</span>
        <span class="badge badge-verdict tone-${verdict.tone}">${escapeHtml(verdict.label)}</span>
      </div>
      <h1>${escapeHtml(deal.title)}</h1>
      <div class="detail-cta-row">
        <div class="price-row">
          <strong class="sale-price detail-price">${formatUsd(deal.price)}</strong>
          <s class="was-price">${formatUsd(deal.was)}</s>
          <span class="pct-pill">-${pct}%</span>
          <span class="save-amt">Save ${formatUsd(savedAmt)}</span>
        </div>
        <div class="card-actions">
          <button type="button" class="btn-save ${isSaved ? 'is-saved' : ''}" data-save-id="${escapeHtml(deal.id)}">
            ${isSaved ? 'Saved to Shortlist' : 'Save Deal'}
          </button>
          <a class="btn-store btn-store-lg" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener noreferrer">
            Open at ${escapeHtml(deal.store)} &rarr;
          </a>
        </div>
      </div>
    </div>

    <div class="detail-grid">
      <section class="detail-panel">
        <h2>Is It Really a Deal?</h2>
        <p class="verdict-headline tone-${verdict.tone}">${escapeHtml(verdict.label)}</p>
        <p>${escapeHtml(deal.evidence)}</p>
        <p class="condition-note">${escapeHtml(deal.condition)}</p>
      </section>

      <section class="detail-panel">
        <h2>Price &amp; Verification Log</h2>
        <dl class="detail-dl">
          <dt>Sale Price</dt><dd>${formatUsd(deal.price)}</dd>
          <dt>Usual Price</dt><dd>${formatUsd(deal.was)}</dd>
          <dt>Savings</dt><dd>${formatUsd(savedAmt)} (${pct}% off)</dd>
          <dt>Store</dt><dd><a href="${escapeHtml(deal.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(deal.store)} product page</a></dd>
          <dt>Checked At</dt><dd>${escapeHtml(formatCheckedTime(deal.checked))}</dd>
          <dt>Read In</dt><dd><a href="${escapeHtml(deal.sourceUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(deal.source)}</a></dd>
        </dl>
      </section>
    </div>
  </article>`;
}

export function renderNotFound() {
  return `<div class="empty-state">
    <h1>Deal not found</h1>
    <p>That deal ID does not exist in our verified list. <a href="#/">Return to all deals</a>.</p>
  </div>`;
}
