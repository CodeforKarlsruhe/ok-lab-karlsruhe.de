import Fuse from 'fuse.js';
import {
  type SearchDoc,
  type SearchTypeBucket,
  SEARCH_FUSE_OPTIONS,
  buildSearchUrlParams,
  computeSearchTypeCounts,
  filterSearchDocs,
  formatSearchStatusText,
  highlightHtml,
  isContentDoc,
  matchesSearchTypeFilter,
  normalizeSearchTypeParam,
} from '../utils/search';

interface OrgDetail {
  name: string;
  url: string;
  description: string;
  collaboration: string;
  isOpenDataProvider: boolean;
  regionLabel: string;
}

type FilterGroupKey = 'tag' | 'person' | 'org';

type FilterChangeEvent = CustomEvent<{ group?: string; value?: string }>;

const DEFAULT_LABELS: Record<FilterGroupKey, string> = {
  tag: 'Tags',
  person: 'Mitwirkende',
  org: 'Organisation',
};

let cachedIndex: SearchDoc[] | null = null;
let fuseInstance: Fuse<SearchDoc> | null = null;

async function initSearchPage(): Promise<void> {
  const input = document.getElementById('page-search-input') as HTMLInputElement | null;
  const clearBtn =
    document.getElementById('page-search-input-clear') ||
    document.getElementById('page-search-clear');
  const filterPills = document.querySelectorAll(
    '#search-filter-pills .filter-pill, .filter-pills-row .filter-pill, .filter-pill'
  );
  const resultsGrid = document.getElementById('results-grid');
  const noResults = document.getElementById('no-results');
  const statusText = document.getElementById('search-status-text');
  const resetBtn = document.getElementById('btn-reset-search');

  const orgDetailCard = document.getElementById('org-detail-card');
  const orgDetailName = document.getElementById('org-detail-name');
  const orgDetailRegion = document.getElementById('org-detail-region');
  const orgDetailOpenData = document.getElementById('org-detail-open-data');
  const orgDetailDesc = document.getElementById('org-detail-description');
  const orgDetailCollab = document.getElementById('org-detail-collaboration');
  const orgDetailCollabText = document.getElementById('org-detail-collaboration-text');
  const orgDetailLink = document.getElementById('org-detail-link') as HTMLAnchorElement | null;
  const orgDetailClear = document.getElementById('org-detail-clear');

  let orgsDetailData: Record<string, OrgDetail> = {};
  try {
    orgsDetailData = JSON.parse(orgDetailCard?.dataset.orgs || '{}');
  } catch {
    orgsDetailData = {};
  }

  function updateOrgDetailCard(orgId: string) {
    if (!orgDetailCard || !orgDetailName) return;
    const org = orgId !== 'all' ? orgsDetailData[orgId] : undefined;
    if (!org) {
      orgDetailCard.hidden = true;
      return;
    }

    orgDetailName.textContent = org.name;
    if (orgDetailRegion) {
      orgDetailRegion.textContent = org.regionLabel;
      orgDetailRegion.hidden = !org.regionLabel;
    }
    if (orgDetailOpenData) {
      orgDetailOpenData.hidden = !org.isOpenDataProvider;
    }
    if (orgDetailDesc) {
      orgDetailDesc.textContent = org.description;
      orgDetailDesc.hidden = !org.description;
    }
    if (orgDetailCollab && orgDetailCollabText) {
      orgDetailCollabText.textContent = org.collaboration;
      orgDetailCollab.hidden = !org.collaboration;
    }
    if (orgDetailLink) {
      if (org.url && /^https?:\/\//.test(org.url)) {
        orgDetailLink.href = org.url;
        orgDetailLink.hidden = false;
      } else {
        orgDetailLink.removeAttribute('href');
        orgDetailLink.hidden = true;
      }
    }
    orgDetailCard.hidden = false;
  }

  const countEls: Record<SearchTypeBucket, HTMLElement | null> = {
    all: document.getElementById('count-all'),
    project: document.getElementById('count-project'),
    event: document.getElementById('count-event'),
    dataset: document.getElementById('count-dataset'),
    protocol: document.getElementById('count-protocol'),
    blog: document.getElementById('count-blog'),
  };

  if (!resultsGrid) return;

  const cardEls = resultsGrid.querySelectorAll<HTMLElement>('.search-result-card');
  const cardMap = new Map<string, HTMLElement>();
  const originalTexts = new Map<string, { title: string; desc: string }>();

  cardEls.forEach((card) => {
    const id = card.dataset.docId;
    if (id) {
      cardMap.set(id, card);
      const titleEl = card.querySelector('.card-title a');
      const descEl = card.querySelector('.card-description');
      originalTexts.set(id, {
        title: titleEl ? titleEl.textContent || '' : '',
        desc: descEl ? descEl.textContent || '' : '',
      });
    }
  });

  let activeType = 'all';
  const filterState: Record<FilterGroupKey, { value: string; label: string }> = {
    tag: { value: 'all', label: '' },
    person: { value: 'all', label: '' },
    org: { value: 'all', label: '' },
  };

  if (!cachedIndex) {
    try {
      const res = await fetch('/search-index.json');
      if (!res.ok) throw new Error('Failed to load search index');
      cachedIndex = await res.json();
    } catch (err) {
      if (statusText) {
        statusText.textContent = 'Fehler beim Laden des Suchindex. Bitte Seite neu laden.';
      }
      console.error(err);
      return;
    }
  }

  const searchIndex = cachedIndex || [];

  if (!fuseInstance) {
    fuseInstance = new Fuse(searchIndex, SEARCH_FUSE_OPTIONS);
  }

  function resolveIndexName(group: FilterGroupKey, val: string): string {
    for (const doc of searchIndex) {
      if (group === 'person') {
        if (doc.type === 'person' && doc.id === `person-${val}`) return doc.title;
        const idx = doc.personIds?.indexOf(val) ?? -1;
        if (idx !== -1 && doc.personNames?.[idx]) return doc.personNames[idx];
      } else if (group === 'org') {
        if (doc.type === 'organization' && doc.id === `org-${val}`) return doc.title;
        const idx = doc.organizationIds?.indexOf(val) ?? -1;
        if (idx !== -1 && doc.organizationNames?.[idx]) return doc.organizationNames[idx];
      } else if (group === 'tag') {
        const hit = (doc.tags || []).find((t) => t.toLowerCase() === val.toLowerCase());
        if (hit) return hit;
      }
    }
    return val;
  }

  function setDropdownFilter(group: FilterGroupKey, rawValue: string, shouldPerformSearch = true) {
    const wrap = document.getElementById(`dropdown-wrap-${group}`);
    const btn = document.getElementById(`btn-dropdown-${group}`);
    const btnLabel = btn?.querySelector('.group-btn-label');
    const btnSelected = document.getElementById(`${group}-btn-selected`);
    const options = wrap?.querySelectorAll<HTMLButtonElement>('.dropdown-option');

    wrap?.classList.remove('is-open');
    btn?.setAttribute('aria-expanded', 'false');

    const normalizedInput = rawValue || 'all';
    const matchedOpt = Array.from(options ?? []).find(
      (o) => o.dataset.val?.toLowerCase() === normalizedInput.toLowerCase()
    );

    const resolvedVal = matchedOpt?.dataset.val || normalizedInput;

    if (resolvedVal === 'all') {
      filterState[group] = { value: 'all', label: '' };
      btn?.classList.remove('has-selection');
      if (btnLabel) btnLabel.textContent = DEFAULT_LABELS[group];
      if (btnSelected) {
        btnSelected.textContent = '';
        btnSelected.classList.add('hidden');
      }
      options?.forEach((o) => {
        const isAll = o.dataset.val === 'all';
        o.classList.toggle('active', isAll);
        o.setAttribute('aria-selected', String(isAll));
      });
    } else {
      const displayName = matchedOpt?.dataset.name || resolveIndexName(group, resolvedVal);
      filterState[group] = { value: resolvedVal, label: displayName };
      btn?.classList.add('has-selection');
      if (btnLabel) btnLabel.textContent = `${DEFAULT_LABELS[group]}:`;
      if (btnSelected) {
        btnSelected.textContent = displayName;
        btnSelected.classList.remove('hidden');
      }
      options?.forEach((o) => {
        const isMatch = o.dataset.val === resolvedVal;
        o.classList.toggle('active', isMatch);
        o.setAttribute('aria-selected', String(isMatch));
      });
    }

    if (shouldPerformSearch) {
      performSearch();
    }
  }

  function updateCounts(matches: SearchDoc[]) {
    const counts = computeSearchTypeCounts(matches);
    (Object.entries(counts) as Array<[SearchTypeBucket, number]>).forEach(([key, num]) => {
      const el = countEls[key];
      if (el) el.textContent = String(num);
    });
  }

  function renderResults(items: SearchDoc[], query: string) {
    if (!resultsGrid || !noResults || !statusText) return;

    if (items.length === 0) {
      cardEls.forEach((card) => (card.style.display = 'none'));
      noResults.classList.remove('hidden');
      statusText.textContent = '';
      return;
    }

    noResults.classList.add('hidden');
    statusText.textContent = formatSearchStatusText(items.length, query, {
      tagLabel: filterState.tag.value !== 'all' ? filterState.tag.label : undefined,
      personLabel: filterState.person.value !== 'all' ? filterState.person.label : undefined,
      orgLabel: filterState.org.value !== 'all' ? filterState.org.label : undefined,
    });

    const activeIds = new Set(items.map((doc) => doc.id));
    cardEls.forEach((card) => {
      if (!activeIds.has(card.dataset.docId || '')) {
        card.style.display = 'none';
      }
    });

    items.forEach((doc) => {
      const card = cardMap.get(doc.id);
      if (!card) return;
      card.style.display = '';
      resultsGrid.appendChild(card);

      const orig = originalTexts.get(doc.id);
      if (orig) {
        const titleEl = card.querySelector('.card-title a');
        if (titleEl) {
          titleEl.innerHTML = highlightHtml(orig.title, query);
        }
        const descEl = card.querySelector('.card-description');
        if (descEl && orig.desc) {
          descEl.innerHTML = highlightHtml(orig.desc, query);
        }
      }
    });
  }

  function performSearch() {
    if (!fuseInstance) return;

    const query = input?.value.trim() || '';
    const queryString = buildSearchUrlParams({
      query,
      type: activeType,
      tag: filterState.tag.value,
      person: filterState.person.value,
      org: filterState.org.value,
    });
    const newUrl = `${window.location.pathname}${queryString ? `?${queryString}` : ''}`;
    window.history.replaceState(null, '', newUrl);

    const basePool = searchIndex.filter(isContentDoc);
    const queryPool: SearchDoc[] = query
      ? fuseInstance
          .search(query)
          .map((r) => r.item)
          .filter(isContentDoc)
      : basePool;

    const matchingPool = filterSearchDocs(queryPool, {
      tag: filterState.tag.value,
      person: filterState.person.value,
      org: filterState.org.value,
    });

    if (activeType !== 'all') {
      const hasTypeMatches = matchingPool.some((d) => matchesSearchTypeFilter(d.type, activeType));
      if (!hasTypeMatches) {
        activeType = 'all';
        filterPills.forEach((p) => {
          p.classList.toggle('active', (p as HTMLElement).dataset.type === 'all');
        });
      }
    }

    updateOrgDetailCard(filterState.org.value);
    updateCounts(matchingPool);

    const filteredResults = matchingPool.filter((doc) =>
      matchesSearchTypeFilter(doc.type, activeType)
    );
    renderResults(filteredResults, query);
  }

  const params = new URLSearchParams(window.location.search);
  const initialQuery = params.get('q') || '';
  const initialType = normalizeSearchTypeParam(params.get('type'));
  const initialTag = params.get('tag') || 'all';
  const initialPerson = params.get('person') || 'all';
  const initialOrg = params.get('org') || params.get('organization') || 'all';

  if (input && initialQuery) {
    input.value = initialQuery;
  }

  if (initialType in countEls) {
    activeType = initialType;
    filterPills.forEach((p) => {
      p.classList.toggle('active', (p as HTMLElement).dataset.type === initialType);
    });
  }

  if (initialTag !== 'all') setDropdownFilter('tag', initialTag, false);
  if (initialPerson !== 'all') setDropdownFilter('person', initialPerson, false);
  if (initialOrg !== 'all') setDropdownFilter('org', initialOrg, false);

  performSearch();

  input?.addEventListener('input', () => {
    performSearch();
  });

  clearBtn?.addEventListener('click', () => {
    if (input) {
      input.value = '';
      input.focus();
      performSearch();
    }
  });

  filterPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      filterPills.forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      activeType = (pill as HTMLElement).dataset.type || 'all';
      performSearch();
    });
  });

  document.addEventListener('filter-change', (e: Event) => {
    const detail = (e as FilterChangeEvent).detail;
    const grp = detail?.group;
    if ((grp === 'tag' || grp === 'person' || grp === 'org') && detail.value !== undefined) {
      setDropdownFilter(grp, detail.value);
    }
  });

  orgDetailClear?.addEventListener('click', () => {
    setDropdownFilter('org', 'all');
  });

  resetBtn?.addEventListener('click', () => {
    if (input) {
      input.value = '';
      const clearBtnEl =
        document.getElementById('page-search-input-clear') ||
        document.getElementById('page-search-clear');
      if (clearBtnEl) clearBtnEl.classList.add('hidden');
    }
    activeType = 'all';
    filterPills.forEach((p) => {
      p.classList.toggle('active', (p as HTMLElement).dataset.type === 'all');
    });
    setDropdownFilter('tag', 'all', false);
    setDropdownFilter('person', 'all', false);
    setDropdownFilter('org', 'all', false);
    performSearch();
  });
}

export function setupSearchPage(): void {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSearchPage);
  } else {
    initSearchPage();
  }
  document.addEventListener('astro:page-load', initSearchPage);
}
