import type Fuse from 'fuse.js';
import {
  type SearchDoc,
  SEARCH_FUSE_OPTIONS,
  escapeHtml,
  highlightHtml,
  isContentDoc,
  matchesSearchTypeFilter,
  sanitizeUrl,
  typeIcons,
} from '../utils/search';

declare global {
  interface Window {
    openSpotlight?: () => void;
    closeSpotlight?: () => void;
  }
}

let searchIndex: SearchDoc[] = [];
let fuseInstance: Fuse<SearchDoc> | null = null;
let activeTypeFilter = 'all';
let activeIndex = 0;
let currentResults: SearchDoc[] = [];
let isIndexLoaded = false;
let isLoading = false;
let isInitialized = false;
let listenersBound = false;

function getOverlay() {
  return document.getElementById('spotlight-overlay');
}

function getInput() {
  return document.getElementById('spotlight-input') as HTMLInputElement | null;
}

function getResultsContainer() {
  return document.getElementById('spotlight-results');
}

function getFullSearchLink() {
  return document.getElementById('spotlight-full-link') as HTMLAnchorElement | null;
}

async function loadSearchIndex() {
  if (isIndexLoaded || isLoading) return;
  isLoading = true;
  try {
    const [res, { default: Fuse }] = await Promise.all([
      fetch('/search-index.json'),
      import('fuse.js'),
    ]);
    if (!res.ok) throw new Error('Search index load failed');
    searchIndex = await res.json();
    fuseInstance = new Fuse(searchIndex, SEARCH_FUSE_OPTIONS);
    isIndexLoaded = true;
  } catch (e) {
    console.error('Error loading search index:', e);
  } finally {
    isLoading = false;
  }
}

function initSpotlight() {
  if (isInitialized) return;
  const input = getInput();
  if (!input) return;
  isInitialized = true;

  input.addEventListener('input', () => {
    performSearch();
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
    }
  });
}

function openSpotlight() {
  const overlay = getOverlay();
  if (!overlay) return;
  initSpotlight();
  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';

  if (!isIndexLoaded) {
    loadSearchIndex().then(() => {
      performSearch();
    });
  } else {
    performSearch();
  }

  setTimeout(() => {
    const inp = getInput();
    inp?.focus();
    inp?.select();
  }, 50);
}

function closeSpotlight() {
  const overlay = getOverlay();
  if (!overlay) return;
  overlay.classList.remove('open');
  overlay.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function performSearch() {
  const resultsContainer = getResultsContainer();
  const input = getInput();
  const fullSearchLink = getFullSearchLink();
  if (!resultsContainer) return;
  const query = input?.value.trim() || '';

  if (fullSearchLink) {
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    if (!['all', 'person', 'tag', 'organization'].includes(activeTypeFilter)) {
      params.set('type', activeTypeFilter);
    }
    fullSearchLink.href = `/suche${params.toString() ? `?${params.toString()}` : ''}`;
  }

  if (!isIndexLoaded) {
    resultsContainer.innerHTML = `
      <div class="spotlight-loading">
        <span>Suchindex wird vorbereitet…</span>
      </div>`;
    return;
  }

  let items: SearchDoc[] = [];

  if (!query) {
    if (activeTypeFilter === 'all') {
      const topContent = searchIndex.filter(isContentDoc).slice(0, 6);
      const topPersons = searchIndex.filter((item) => item.type === 'person').slice(0, 2);
      items = [...topContent, ...topPersons];
    } else {
      items = searchIndex
        .filter((item) => matchesSearchTypeFilter(item.type, activeTypeFilter))
        .slice(0, 8);
    }
  } else if (fuseInstance) {
    const fuseResults = fuseInstance.search(query);
    items = fuseResults
      .map((r) => r.item)
      .filter((item) => matchesSearchTypeFilter(item.type, activeTypeFilter))
      .slice(0, 10);
  }

  currentResults = items;
  activeIndex = 0;
  resultsContainer.scrollTop = 0;
  renderResults(query, items);
}

function renderResults(query: string, items: SearchDoc[]) {
  const resultsContainer = getResultsContainer();
  if (!resultsContainer) return;

  if (items.length === 0) {
    resultsContainer.innerHTML = `
      <div class="spotlight-empty">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        <p class="empty-title">Keine Treffer für "${escapeHtml(query)}"</p>
        <p class="empty-subtitle">Versuche einen anderen Suchbegriff oder wechsle den Filter.</p>
      </div>`;
    return;
  }

  resultsContainer.innerHTML = items
    .map((doc, idx) => {
      const isSelected = idx === activeIndex;
      const iconSvg = typeIcons[doc.type] || typeIcons.project;
      const isExt = Boolean(doc.isExternal);
      const safeUrl = sanitizeUrl(doc.url);
      const safeImage = doc.image ? escapeHtml(doc.image) : '';
      return `
      <a
        href="${safeUrl}"
        ${isExt ? 'target="_blank" rel="noopener noreferrer"' : ''}
        class="spotlight-item ${isSelected ? 'selected' : ''}"
        data-index="${idx}"
        role="option"
        aria-selected="${isSelected}"
      >
        <div class="item-thumb-col" aria-hidden="true">
          ${
            safeImage
              ? `<img src="${safeImage}" alt="" class="item-thumb-img" loading="lazy" data-type="${escapeHtml(doc.type)}" />`
              : `<div class="item-thumb-fallback"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${iconSvg}</svg></div>`
          }
        </div>
        <div class="item-info-col">
          <div class="item-header-row">
            <span class="item-title">${highlightHtml(doc.title, query)}</span>
            <span class="item-badge badge-${escapeHtml(doc.type)}">${escapeHtml(doc.typeLabel)}</span>
          </div>
          ${doc.description ? `<p class="item-desc">${highlightHtml(doc.description, query)}</p>` : ''}
          ${doc.category ? `<span class="item-meta">${escapeHtml(doc.category)}</span>` : ''}
        </div>
        <div class="item-arrow-col" aria-hidden="true">
          <span class="item-arrow">${isExt ? '<span class="link-arrow"></span>' : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="link-arrow" aria-hidden="true"><path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path></svg>'}</span>
        </div>
      </a>
    `;
    })
    .join('');

  attachItemEvents();
}

function attachItemEvents() {
  const resultsContainer = getResultsContainer();
  if (!resultsContainer) return;

  resultsContainer.querySelectorAll<HTMLImageElement>('.item-thumb-img').forEach((img) => {
    img.addEventListener(
      'error',
      () => {
        const parent = img.parentElement;
        if (parent) {
          const type = img.dataset.type || 'project';
          const icon = typeIcons[type] || typeIcons.project;
          parent.innerHTML = `<div class="item-thumb-fallback"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${icon}</svg></div>`;
        }
      },
      { once: true }
    );
  });

  const itemEls = resultsContainer.querySelectorAll<HTMLElement>('.spotlight-item');
  itemEls.forEach((el) => {
    el.addEventListener('mouseenter', () => {
      const idx = Number(el.dataset.index);
      if (!isNaN(idx) && idx !== activeIndex) {
        activeIndex = idx;
        itemEls.forEach((other, oIdx) => {
          other.classList.toggle('selected', oIdx === activeIndex);
          other.setAttribute('aria-selected', oIdx === activeIndex ? 'true' : 'false');
        });
      }
    });
  });
}

function updateSelection() {
  const resultsContainer = getResultsContainer();
  const itemEls = resultsContainer?.querySelectorAll<HTMLElement>('.spotlight-item');
  if (!itemEls || itemEls.length === 0 || !resultsContainer) return;

  itemEls.forEach((el, idx) => {
    const isSelected = idx === activeIndex;
    el.classList.toggle('selected', isSelected);
    el.setAttribute('aria-selected', isSelected ? 'true' : 'false');
  });

  const selectedEl = itemEls[activeIndex];
  if (selectedEl) {
    const containerTop = resultsContainer.scrollTop;
    const containerHeight = resultsContainer.clientHeight;
    const elemTop = selectedEl.offsetTop;
    const elemHeight = selectedEl.offsetHeight;

    if (elemTop < containerTop) {
      resultsContainer.scrollTop = elemTop;
    } else if (elemTop + elemHeight > containerTop + containerHeight) {
      resultsContainer.scrollTop = elemTop + elemHeight - containerHeight;
    }
  }
}

export function setupSearchSpotlight(): void {
  window.openSpotlight = openSpotlight;
  window.closeSpotlight = closeSpotlight;

  if (!listenersBound) {
    listenersBound = true;

    document.addEventListener('click', (e) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const openTrigger = target.closest('[data-open-search]');
      if (openTrigger) {
        e.preventDefault();
        openSpotlight();
        return;
      }

      if (
        target.matches('#spotlight-backdrop') ||
        target.closest('#spotlight-backdrop') ||
        target.closest('#spotlight-close')
      ) {
        closeSpotlight();
        return;
      }

      const pill = target.closest('.spotlight-pill') as HTMLElement | null;
      if (pill) {
        const container = pill.closest('.spotlight-filters');
        if (container) {
          container
            .querySelectorAll('.spotlight-pill')
            .forEach((p) => p.classList.remove('active'));
          pill.classList.add('active');
          activeTypeFilter = pill.dataset.type || 'all';
          performSearch();
        }
      }
    });

    window.addEventListener('keydown', (e) => {
      const overlay = getOverlay();
      const isOpen = overlay?.classList.contains('open');

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) {
          closeSpotlight();
        } else {
          openSpotlight();
        }
        return;
      }

      if (
        e.key === '/' &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName || '')
      ) {
        e.preventDefault();
        openSpotlight();
        return;
      }

      if (!isOpen) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        closeSpotlight();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (currentResults.length > 0) {
          activeIndex = (activeIndex + 1) % currentResults.length;
          updateSelection();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (currentResults.length > 0) {
          activeIndex = (activeIndex - 1 + currentResults.length) % currentResults.length;
          updateSelection();
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (currentResults[activeIndex]) {
          const target = currentResults[activeIndex];
          const safeUrl = sanitizeUrl(target.url);
          if (safeUrl !== '#') {
            if (target.isExternal) {
              window.open(safeUrl, '_blank', 'noopener,noreferrer');
            } else {
              window.location.href = safeUrl;
            }
          }
        } else {
          const q = getInput()?.value.trim() || '';
          window.location.href = `/suche?q=${encodeURIComponent(q)}`;
        }
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSpotlight);
  } else {
    initSpotlight();
  }
  document.addEventListener('astro:page-load', initSpotlight);
}
