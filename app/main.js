// Application bootstrap, hash router, filter state, and dynamic data loading for MarkdownIndex.

import { applyFilters, sortDeals, summarizeDeals, uniqueValues } from './filters.js';
import {
  renderDealGrid,
  renderDetailPage,
  renderListPage,
  renderNotFound,
} from './views.js';

const STORAGE_KEY = 'markdownindex_saved_v1';
const appEl = document.getElementById('app');
const savedCountEl = document.getElementById('saved-count');

const state = {
  query: '',
  category: 'all',
  store: 'all',
  minDiscount: 0,
  verdict: 'all',
  sort: 'signal',
  onlySaved: false,
};

let allDeals = [];
let categories = [];
let stores = [];

function loadSavedIds() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return new Set(raw ? JSON.parse(raw) : []);
  } catch {
    return new Set();
  }
}

function persistSavedIds(ids) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids]));
  } catch {
    // Ignore storage quota errors in restricted browsing modes.
  }
  if (savedCountEl) savedCountEl.textContent = String(ids.size);
}

const savedIds = loadSavedIds();
persistSavedIds(savedIds);

function updateGridOnly() {
  const container = document.getElementById('deals-container');
  if (!container) return;
  const filtered = sortDeals(applyFilters(allDeals, state, savedIds), state.sort);
  container.innerHTML = renderDealGrid(filtered, savedIds);
  const showingEl = document.querySelector('.stats-grid dd');
  if (showingEl) showingEl.textContent = `${filtered.length} / ${allDeals.length}`;
}

function bindListEvents() {
  const searchInput = document.getElementById('search-input');
  const storeSelect = document.getElementById('store-select');
  const discountSelect = document.getElementById('discount-select');
  const verdictSelect = document.getElementById('verdict-select');
  const sortSelect = document.getElementById('sort-select');
  const resetBtn = document.getElementById('reset-filters');

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      state.query = searchInput.value;
      updateGridOnly();
    });
  }
  if (storeSelect) {
    storeSelect.addEventListener('change', () => {
      state.store = storeSelect.value;
      updateGridOnly();
    });
  }
  if (discountSelect) {
    discountSelect.addEventListener('change', () => {
      state.minDiscount = Number(discountSelect.value);
      updateGridOnly();
    });
  }
  if (verdictSelect) {
    verdictSelect.addEventListener('change', () => {
      state.verdict = verdictSelect.value;
      updateGridOnly();
    });
  }
  if (sortSelect) {
    sortSelect.addEventListener('change', () => {
      state.sort = sortSelect.value;
      updateGridOnly();
    });
  }
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      state.query = '';
      state.category = 'all';
      state.store = 'all';
      state.minDiscount = 0;
      state.verdict = 'all';
      state.sort = 'signal';
      render();
    });
  }

  appEl.querySelectorAll('[data-filter-category]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.category = btn.getAttribute('data-filter-category') || 'all';
      render();
    });
  });
}

function bindSaveButtons() {
  appEl.addEventListener('click', (event) => {
    const target = event.target.closest('[data-save-id]');
    if (!target) return;
    const id = target.getAttribute('data-save-id');
    if (!id) return;
    if (savedIds.has(id)) {
      savedIds.delete(id);
    } else {
      savedIds.add(id);
    }
    persistSavedIds(savedIds);
    render();
  });
}

function render() {
  window.__shotReady = false;
  const hash = location.hash || '#/';
  const dealMatch = hash.match(/^#\/deal\/([^/?]+)/);

  if (dealMatch) {
    const id = decodeURIComponent(dealMatch[1]);
    const found = allDeals.find((d) => d.id === id);
    document.title = `${found ? found.title : 'Not found'} · MarkdownIndex`;
    appEl.innerHTML = found ? renderDetailPage(found, savedIds.has(found.id)) : renderNotFound();
  } else {
    state.onlySaved = hash.startsWith('#/saved');
    document.title = state.onlySaved
      ? 'Saved Deals · MarkdownIndex'
      : 'MarkdownIndex — Black Friday 2026 Verified Deal Finder';
    const filtered = sortDeals(applyFilters(allDeals, state, savedIds), state.sort);
    const summary = summarizeDeals(filtered);
    appEl.innerHTML = renderListPage({
      allDeals,
      filteredDeals: filtered,
      categories,
      stores,
      state,
      summary,
      savedIds,
    });
    bindListEvents();
  }

  window.scrollTo(0, 0);
  window.__shotReady = true;
}

async function init() {
  window.__shotReady = false;
  const mod = await import('./data.js');
  allDeals = mod.deals;
  categories = uniqueValues(allDeals, 'category');
  stores = uniqueValues(allDeals, 'store');
  bindSaveButtons();
  window.addEventListener('hashchange', render);
  render();
}

init();
