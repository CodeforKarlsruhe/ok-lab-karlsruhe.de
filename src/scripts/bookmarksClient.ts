import {
  BOOKMARK_FILTER_LABELS,
  BOOKMARK_QUERY_PARAM,
  BOOKMARK_TYPE_ORDER,
  BOOKMARKS_CHANGE_EVENT,
  BOOKMARKS_STORAGE_KEY,
  buildShareUrl,
  formatBookmarksJson,
  formatBookmarksMarkdown,
  mergeBookmarkKeys,
  parseImportedBookmarksJson,
  parseSharedKeysFromSearch,
  readBookmarkKeys,
  resolveBookmarkRecords,
  toggleBookmarkKey,
  writeBookmarkKeys,
  type BookmarkEntityType,
  type BookmarkRecord,
} from '../utils/bookmarks';
import type { SearchDoc } from '../utils/search';

let cachedDocs: SearchDoc[] | null = null;
let docsPromise: Promise<SearchDoc[]> | null = null;

async function loadSearchDocs(): Promise<SearchDoc[]> {
  if (cachedDocs) return cachedDocs;
  if (docsPromise) return docsPromise;
  docsPromise = fetch('/search-index.json')
    .then((res) => {
      if (!res.ok) throw new Error('Suchindex konnte nicht geladen werden.');
      return res.json() as Promise<SearchDoc[]>;
    })
    .then((docs) => {
      cachedDocs = Array.isArray(docs) ? docs : [];
      return cachedDocs;
    })
    .catch(() => {
      docsPromise = null;
      return [];
    });
  return docsPromise;
}

function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function todayIso(): string {
  const d = new Date();
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
}

function isSafeLocalAsset(src?: string): boolean {
  return Boolean(src && src.startsWith('/') && !src.startsWith('//'));
}

function createBookmarkItemElement(
  record: BookmarkRecord,
  removable: boolean,
  onRemove: (key: string) => void
): HTMLLIElement {
  const li = document.createElement('li');
  li.className = 'bookmark-item';

  const link = document.createElement('a');
  link.className = 'bookmark-item-link';
  link.href = record.url;

  const media = document.createElement('div');
  media.className = 'bookmark-item-thumb';
  if (isSafeLocalAsset(record.image)) {
    const img = document.createElement('img');
    img.src = record.image!;
    img.alt = record.imageAlt || record.title;
    img.loading = 'lazy';
    img.decoding = 'async';
    media.appendChild(img);
  } else {
    media.classList.add('is-placeholder');
    const initials = document.createElement('span');
    initials.setAttribute('aria-hidden', 'true');
    initials.textContent = record.typeLabel.slice(0, 2).toUpperCase();
    media.appendChild(initials);
  }

  const body = document.createElement('div');
  body.className = 'bookmark-item-body';

  const meta = document.createElement('span');
  meta.className = 'bookmark-item-type';
  meta.textContent = record.typeLabel;

  const title = document.createElement('span');
  title.className = 'bookmark-item-title';
  title.textContent = record.title;

  body.appendChild(meta);
  body.appendChild(title);

  if (record.description) {
    const desc = document.createElement('span');
    desc.className = 'bookmark-item-desc';
    const clean = record.description.replace(/\s+/g, ' ').trim();
    desc.textContent = clean.length > 110 ? `${clean.slice(0, 109).trim()}…` : clean;
    body.appendChild(desc);
  }

  link.appendChild(media);
  link.appendChild(body);
  li.appendChild(link);

  if (removable) {
    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'bookmark-remove-btn';
    removeBtn.setAttribute('aria-label', `${record.title} aus der Merkliste entfernen`);
    removeBtn.title = 'Entfernen';
    removeBtn.textContent = '×';
    removeBtn.addEventListener('click', () => onRemove(record.key));
    li.appendChild(removeBtn);
  }

  return li;
}

export function initBookmarks(): void {
  const dialogEl = document.getElementById('bookmarks-dialog') as HTMLDialogElement | null;
  if (!dialogEl) return;
  const dialog: HTMLDialogElement = dialogEl;

  const closeBtn = dialog.querySelector<HTMLButtonElement>('[data-bookmarks-close]');
  const titleEl = dialog.querySelector<HTMLElement>('#bookmarks-dialog-title');
  const liveEl = dialog.querySelector<HTMLElement>('[data-bookmarks-live]');
  const menuWrap = dialog.querySelector<HTMLElement>('[data-bookmarks-menu-wrap]');
  const menuTrigger = dialog.querySelector<HTMLButtonElement>('[data-bookmarks-menu-trigger]');
  const menuEl = dialog.querySelector<HTMLElement>('[data-bookmarks-menu]');
  const sharedBanner = dialog.querySelector<HTMLElement>('[data-bookmarks-shared-banner]');
  const sharedTextEl = dialog.querySelector<HTMLElement>('[data-bookmarks-shared-text]');
  const sharedAdoptBtn = dialog.querySelector<HTMLButtonElement>('[data-bookmarks-shared-adopt]');
  const sharedOwnBtn = dialog.querySelector<HTMLButtonElement>('[data-bookmarks-shared-own]');
  const filtersEl = dialog.querySelector<HTMLElement>('[data-bookmarks-filters]');
  const listEl = dialog.querySelector<HTMLUListElement>('[data-bookmarks-list]');
  const emptyEl = dialog.querySelector<HTMLElement>('[data-bookmarks-empty]');
  const loadingEl = dialog.querySelector<HTMLElement>('[data-bookmarks-loading]');
  const footerEl = dialog.querySelector<HTMLElement>('[data-bookmarks-footer]');
  const shareBtn = dialog.querySelector<HTMLButtonElement>('[data-bookmarks-share]');
  const copyMdBtn = dialog.querySelector<HTMLButtonElement>('[data-bookmarks-copy-md]');
  const downloadMdBtn = dialog.querySelector<HTMLButtonElement>('[data-bookmarks-download-md]');
  const downloadJsonBtn = dialog.querySelector<HTMLButtonElement>('[data-bookmarks-download-json]');
  const importTriggers = dialog.querySelectorAll<HTMLButtonElement>(
    '[data-bookmarks-import-trigger]'
  );
  const importInput = dialog.querySelector<HTMLInputElement>('[data-bookmarks-import-input]');
  const clearBtn = dialog.querySelector<HTMLButtonElement>('[data-bookmarks-clear]');

  let activeFilter: BookmarkEntityType | 'all' = 'all';
  let sharedKeys: string[] | null = null;
  let clearConfirmTimer: number | null = null;
  const feedbackTimers = new WeakMap<HTMLButtonElement, number>();

  function announce(msg: string): void {
    if (!liveEl) return;
    liveEl.textContent = '';
    requestAnimationFrame(() => {
      liveEl.textContent = msg;
    });
  }

  function isShareMenuOpen(): boolean {
    return Boolean(menuEl && !menuEl.hidden);
  }

  function setShareMenuOpen(open: boolean, restoreFocus = false): void {
    if (!menuEl) return;
    menuEl.hidden = !open;
    menuWrap?.classList.toggle('is-open', open);
    menuTrigger?.setAttribute('aria-expanded', String(open));
    if (!open && restoreFocus) {
      menuTrigger?.focus();
    }
  }

  function flashButton(btn: HTMLButtonElement | null, tempLabel: string): void {
    if (!btn) return;
    const target = btn.querySelector<HTMLElement>('[data-btn-label]') ?? btn;
    const orig = target.dataset.originalLabel ?? target.textContent ?? '';
    target.dataset.originalLabel = orig;
    target.textContent = tempLabel;
    const prev = feedbackTimers.get(btn);
    if (prev) window.clearTimeout(prev);
    feedbackTimers.set(
      btn,
      window.setTimeout(() => {
        target.textContent = orig;
      }, 2000)
    );
  }

  function syncGlobalControls(keys: string[] = readBookmarkKeys()): void {
    const keySet = new Set(keys);
    const count = keys.length;

    document.querySelectorAll<HTMLElement>('[data-bookmarks-badge]').forEach((badge) => {
      badge.hidden = count === 0;
      badge.textContent = count > 99 ? '99+' : String(count);
    });

    document.querySelectorAll<HTMLButtonElement>('[data-open-bookmarks]').forEach((trigger) => {
      trigger.setAttribute(
        'aria-label',
        count > 0 ? `Merkliste öffnen (${count} Einträge)` : 'Merkliste öffnen'
      );
    });

    document.querySelectorAll<HTMLButtonElement>('[data-bookmark-toggle]').forEach((btn) => {
      const itemKey = btn.dataset.bookmarkToggle || '';
      const saved = keySet.has(itemKey);
      btn.setAttribute('aria-pressed', String(saved));
      const labelSpan = btn.querySelector<HTMLElement>('.bookmark-btn-label');
      if (labelSpan) {
        labelSpan.textContent = saved
          ? btn.dataset.bookmarkSavedLabel || 'Gemerkt'
          : btn.dataset.bookmarkLabel || 'Merken';
      }
    });
  }

  function getDisplayedKeys(): string[] {
    return sharedKeys !== null ? sharedKeys : readBookmarkKeys();
  }

  function resetClearButton(): void {
    if (!clearBtn) return;
    if (clearConfirmTimer) {
      window.clearTimeout(clearConfirmTimer);
      clearConfirmTimer = null;
    }
    clearBtn.dataset.confirm = 'false';
    clearBtn.textContent = 'Liste leeren';
  }

  function renderFilters(records: BookmarkRecord[]): void {
    if (!filtersEl) return;
    filtersEl.textContent = '';

    const presentTypes = BOOKMARK_TYPE_ORDER.filter((type) =>
      records.some((record) => record.type === type)
    );

    if (presentTypes.length <= 1) {
      filtersEl.hidden = true;
      activeFilter = 'all';
      return;
    }

    if (activeFilter !== 'all' && !presentTypes.includes(activeFilter)) {
      activeFilter = 'all';
    }

    filtersEl.hidden = false;

    const addPill = (id: BookmarkEntityType | 'all', label: string, count: number) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bookmark-filter-pill';
      btn.dataset.active = String(activeFilter === id);
      btn.setAttribute('aria-pressed', String(activeFilter === id));
      btn.textContent = `${label} (${count})`;
      btn.addEventListener('click', () => {
        activeFilter = id;
        void renderDrawer();
      });
      filtersEl.appendChild(btn);
    };

    addPill('all', 'Alle', records.length);
    for (const type of presentTypes) {
      const count = records.filter((r) => r.type === type).length;
      addPill(type, BOOKMARK_FILTER_LABELS[type], count);
    }
  }

  async function renderDrawer(): Promise<void> {
    if (!listEl || !emptyEl || !loadingEl || !footerEl) return;
    const isSharedMode = sharedKeys !== null;
    const keys = getDisplayedKeys();

    if (titleEl) {
      titleEl.textContent = isSharedMode ? 'Geteilte Merkliste' : 'Merkliste';
    }
    if (sharedBanner) {
      sharedBanner.hidden = !isSharedMode;
    }
    if (clearBtn) {
      clearBtn.hidden = isSharedMode;
    }

    if (keys.length === 0) {
      loadingEl.hidden = true;
      listEl.hidden = true;
      listEl.textContent = '';
      if (filtersEl) filtersEl.hidden = true;
      emptyEl.hidden = false;
      footerEl.hidden = true;
      if (shareBtn) shareBtn.disabled = true;
      if (copyMdBtn) copyMdBtn.disabled = true;
      if (downloadMdBtn) downloadMdBtn.disabled = true;
      if (downloadJsonBtn) downloadJsonBtn.disabled = true;
      if (clearBtn) clearBtn.disabled = true;
      return;
    }

    loadingEl.hidden = false;
    emptyEl.hidden = true;

    const docs = await loadSearchDocs();
    const records = resolveBookmarkRecords(keys, docs);
    loadingEl.hidden = true;

    if (isSharedMode && sharedTextEl) {
      sharedTextEl.textContent = `Geteilte Merkliste (${records.length} ${records.length === 1 ? 'Eintrag' : 'Einträge'})`;
    }

    if (records.length === 0) {
      listEl.hidden = true;
      listEl.textContent = '';
      if (filtersEl) filtersEl.hidden = true;
      emptyEl.hidden = false;
      footerEl.hidden = true;
      if (shareBtn) shareBtn.disabled = true;
      if (copyMdBtn) copyMdBtn.disabled = true;
      if (downloadMdBtn) downloadMdBtn.disabled = true;
      if (downloadJsonBtn) downloadJsonBtn.disabled = true;
      if (clearBtn) clearBtn.disabled = true;
      return;
    }

    renderFilters(records);
    const visible =
      activeFilter === 'all' ? records : records.filter((record) => record.type === activeFilter);

    listEl.textContent = '';
    for (const record of visible) {
      listEl.appendChild(
        createBookmarkItemElement(record, !isSharedMode, (key) => {
          toggleBookmarkKey(key);
          announce(`${record.title} entfernt.`);
        })
      );
    }
    listEl.hidden = false;
    footerEl.hidden = isSharedMode;

    if (shareBtn) shareBtn.disabled = false;
    if (copyMdBtn) copyMdBtn.disabled = false;
    if (downloadMdBtn) downloadMdBtn.disabled = false;
    if (downloadJsonBtn) downloadJsonBtn.disabled = false;
    if (clearBtn) clearBtn.disabled = false;
  }

  function clearSharedQueryParam(): void {
    try {
      const url = new URL(window.location.href);
      if (!url.searchParams.has(BOOKMARK_QUERY_PARAM)) return;
      url.searchParams.delete(BOOKMARK_QUERY_PARAM);
      window.history.replaceState({}, '', url.pathname + url.search + url.hash);
    } catch {
      // Ignore history API errors
    }
  }

  function openDrawer(incomingSharedKeys?: string[]): void {
    sharedKeys = incomingSharedKeys && incomingSharedKeys.length > 0 ? incomingSharedKeys : null;
    activeFilter = 'all';
    resetClearButton();
    setShareMenuOpen(false);
    if (!dialog.open) {
      dialog.showModal();
    }
    void renderDrawer();
  }

  function closeDrawer(): void {
    resetClearButton();
    setShareMenuOpen(false);
    if (dialog.open) dialog.close();
  }

  async function getCurrentRecords(): Promise<BookmarkRecord[]> {
    const docs = await loadSearchDocs();
    return resolveBookmarkRecords(getDisplayedKeys(), docs);
  }

  // Bind page-level BookmarkButtons
  document.querySelectorAll<HTMLButtonElement>('[data-bookmark-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.bookmarkToggle || '';
      const result = toggleBookmarkKey(key);
      announce(result.saved ? 'Zur Merkliste hinzugefügt.' : 'Aus der Merkliste entfernt.');
    });
  });

  // Bind header triggers
  document.querySelectorAll<HTMLButtonElement>('[data-open-bookmarks]').forEach((btn) => {
    btn.addEventListener('click', () => openDrawer());
  });

  menuTrigger?.addEventListener('click', (e) => {
    e.stopPropagation();
    setShareMenuOpen(!isShareMenuOpen());
  });

  closeBtn?.addEventListener('click', closeDrawer);
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) {
      closeDrawer();
      return;
    }
    if (isShareMenuOpen() && !(e.target as Element | null)?.closest('[data-bookmarks-menu-wrap]')) {
      setShareMenuOpen(false);
    }
  });
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isShareMenuOpen()) {
      e.preventDefault();
      e.stopPropagation();
      setShareMenuOpen(false, true);
    }
  });
  dialog.addEventListener('close', () => {
    resetClearButton();
    setShareMenuOpen(false);
    if (sharedKeys !== null) {
      sharedKeys = null;
      clearSharedQueryParam();
    }
  });

  sharedAdoptBtn?.addEventListener('click', () => {
    if (!sharedKeys) return;
    const { added } = mergeBookmarkKeys(sharedKeys);
    sharedKeys = null;
    clearSharedQueryParam();
    announce(`${added} neue ${added === 1 ? 'Eintrag' : 'Einträge'} übernommen.`);
    void renderDrawer();
  });

  sharedOwnBtn?.addEventListener('click', () => {
    sharedKeys = null;
    clearSharedQueryParam();
    void renderDrawer();
  });

  shareBtn?.addEventListener('click', async () => {
    const url = buildShareUrl(getDisplayedKeys(), window.location.origin);
    try {
      await navigator.clipboard.writeText(url);
      flashButton(shareBtn, 'Link kopiert');
      announce('Link zur Merkliste in die Zwischenablage kopiert.');
    } catch {
      window.prompt('Link zur Merkliste kopieren:', url);
    }
  });

  copyMdBtn?.addEventListener('click', async () => {
    const records = await getCurrentRecords();
    const md = formatBookmarksMarkdown(records, window.location.origin, todayIso());
    try {
      await navigator.clipboard.writeText(md);
      flashButton(copyMdBtn, 'Kopiert');
      announce('Merkliste als Markdown kopiert.');
    } catch {
      flashButton(copyMdBtn, 'Fehler');
    }
  });

  downloadMdBtn?.addEventListener('click', async () => {
    const records = await getCurrentRecords();
    const md = formatBookmarksMarkdown(records, window.location.origin, todayIso());
    downloadFile(md, `oklab-merkliste-${todayIso()}.md`, 'text/markdown;charset=utf-8');
    setShareMenuOpen(false);
    announce('Merkliste als Markdown-Datei heruntergeladen.');
  });

  downloadJsonBtn?.addEventListener('click', async () => {
    const records = await getCurrentRecords();
    const json = formatBookmarksJson(records, window.location.origin);
    downloadFile(json, `oklab-merkliste-${todayIso()}.json`, 'application/json;charset=utf-8');
    setShareMenuOpen(false);
    announce('Merkliste als JSON-Datei gesichert.');
  });

  importTriggers.forEach((btn) => {
    btn.addEventListener('click', () => {
      setShareMenuOpen(false);
      importInput?.click();
    });
  });

  importInput?.addEventListener('change', async () => {
    const file = importInput.files?.[0];
    importInput.value = '';
    if (!file) return;
    try {
      const raw = await file.text();
      const imported = parseImportedBookmarksJson(raw);
      const { added } = mergeBookmarkKeys(imported);
      sharedKeys = null;
      announce(`${added} ${added === 1 ? 'Eintrag' : 'Einträge'} importiert.`);
      void renderDrawer();
    } catch (err) {
      announce(err instanceof Error ? err.message : 'Import fehlgeschlagen.');
    }
  });

  clearBtn?.addEventListener('click', () => {
    if (clearBtn.dataset.confirm === 'true') {
      writeBookmarkKeys([]);
      resetClearButton();
      announce('Merkliste geleert.');
      return;
    }
    clearBtn.dataset.confirm = 'true';
    clearBtn.textContent = 'Wirklich leeren?';
    clearConfirmTimer = window.setTimeout(resetClearButton, 4000);
  });

  // Sync across components (stories viewer, bookmark button, drawer) and tabs
  window.addEventListener(BOOKMARKS_CHANGE_EVENT, () => {
    const keys = readBookmarkKeys();
    syncGlobalControls(keys);
    if (dialog.open && sharedKeys === null) {
      void renderDrawer();
    }
  });

  window.addEventListener('storage', (e) => {
    if (e.key === BOOKMARKS_STORAGE_KEY) {
      syncGlobalControls(readBookmarkKeys());
      if (dialog.open && sharedKeys === null) {
        void renderDrawer();
      }
    }
  });

  // Initial sync & optional ?merkliste=... auto-open
  syncGlobalControls(readBookmarkKeys());
  const incomingShared = parseSharedKeysFromSearch(window.location.search);
  if (incomingShared.length > 0) {
    openDrawer(incomingShared);
  }
}
