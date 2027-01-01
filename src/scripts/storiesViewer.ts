import {
  getAdjacentStoryTarget,
  selectDailyEvergreenKeys,
  type AdjacentStoryTarget,
  type StoriesCirclePayload,
  type StoriesIndexPayload,
  type StoryItem,
} from '../utils/stories';

const SAVED_KEY = 'oklab_saved_stories';
const SEEN_KEY = 'oklab_seen_stories';
const GEMERKT_ID = 'gemerkt';

interface ActiveState {
  circleId: string;
  index: number;
  sheetOpen: boolean;
  muted: boolean;
}

function readStringList(storageKey: string): string[] {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

function writeStringList(storageKey: string, values: string[]): void {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(values));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

function todayLocalIso(): string {
  const d = new Date();
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function initStoriesViewer(): void {
  const barNode = document.querySelector<HTMLElement>('[data-stories-bar]');
  const dialogNode = document.getElementById('stories-viewer') as HTMLDialogElement | null;
  if (!barNode || !dialogNode) return;
  const bar: HTMLElement = barNode;
  const dialog: HTMLDialogElement = dialogNode;

  const savedCircleBtn = bar.querySelector<HTMLButtonElement>('[data-story-circle="gemerkt"]');
  const savedCountEl = bar.querySelector<HTMLElement>('[data-saved-count]');
  const tabsEl = dialog.querySelector<HTMLElement>('[data-stories-tabs]');
  const progressEl = dialog.querySelector<HTMLElement>('[data-stories-progress]');
  const counterEl = dialog.querySelector<HTMLElement>('[data-stories-counter]');
  const circleLabelEl = dialog.querySelector<HTMLElement>('[data-stories-circle-label]');
  const liveEl = dialog.querySelector<HTMLElement>('[data-stories-live]');
  const stageEl = dialog.querySelector<HTMLElement>('[data-stories-stage]');
  const trackWrapEl = dialog.querySelector<HTMLElement>('[data-stories-track-wrap]');
  const backdropPrevEl = dialog.querySelector<HTMLElement>('[data-stories-backdrop-prev]');
  const imgPrevEl = dialog.querySelector<HTMLImageElement>('[data-stories-img-prev]');
  const backdropNextEl = dialog.querySelector<HTMLElement>('[data-stories-backdrop-next]');
  const imgNextEl = dialog.querySelector<HTMLImageElement>('[data-stories-img-next]');
  const backdropEl = dialog.querySelector<HTMLElement>('[data-stories-backdrop]');
  const imgEl = dialog.querySelector<HTMLImageElement>('[data-stories-img]');
  const videoEl = dialog.querySelector<HTMLVideoElement>('[data-stories-video]');
  const trackEl = dialog.querySelector<HTMLTrackElement>('[data-stories-track]');
  const videoControlsEl = dialog.querySelector<HTMLElement>('[data-stories-video-controls]');
  const playBtn = dialog.querySelector<HTMLButtonElement>('[data-stories-play]');
  const muteBtn = dialog.querySelector<HTMLButtonElement>('[data-stories-mute]');
  const prevBtn = dialog.querySelector<HTMLButtonElement>('[data-stories-prev]');
  const nextBtn = dialog.querySelector<HTMLButtonElement>('[data-stories-next]');
  const closeBtn = dialog.querySelector<HTMLButtonElement>('[data-stories-close]');
  const tapPrev = dialog.querySelector<HTMLButtonElement>('[data-stories-tap="prev"]');
  const tapNext = dialog.querySelector<HTMLButtonElement>('[data-stories-tap="next"]');
  const captionEl = dialog.querySelector<HTMLElement>('[data-stories-caption]');
  const readMoreBtn = dialog.querySelector<HTMLButtonElement>('[data-stories-readmore]');
  const sheetToggleBtn = dialog.querySelector<HTMLButtonElement>('[data-stories-sheet-toggle]');
  const panelEl = dialog.querySelector<HTMLElement>('[data-stories-panel]');

  const badgeEl = dialog.querySelector<HTMLElement>('[data-stories-badge]');
  const metaEl = dialog.querySelector<HTMLElement>('[data-stories-meta]');
  const titleEl = dialog.querySelector<HTMLElement>('[data-stories-title]');
  const teaserEl = dialog.querySelector<HTMLElement>('[data-stories-teaser]');
  const tagsEl = dialog.querySelector<HTMLElement>('[data-stories-tags]');
  const detailLink = dialog.querySelector<HTMLAnchorElement>('[data-stories-detail]');
  const saveBtn = dialog.querySelector<HTMLButtonElement>('[data-stories-save]');
  const shareBtn = dialog.querySelector<HTMLButtonElement>('[data-stories-share]');
  const discussLink = dialog.querySelector<HTMLAnchorElement>('[data-stories-discuss]');

  let payload: StoriesIndexPayload | null = null;
  let loadPromise: Promise<StoriesIndexPayload | null> | null = null;
  const savedSet = new Set<string>(readStringList(SAVED_KEY));
  const seenSet = new Set<string>(readStringList(SEEN_KEY));
  let pushedHistory = false;
  let shareResetTimer: number | null = null;
  let suppressClickUntil = 0;
  let pendingSlideFinish: (() => void) | null = null;
  let slideTimer: number | null = null;

  const state: ActiveState = {
    circleId: '',
    index: 0,
    sheetOpen: false,
    muted: true,
  };

  function getResolvedCircles(): StoriesCirclePayload[] {
    if (!payload) return [];
    const today = todayLocalIso();
    const resolved: StoriesCirclePayload[] = payload.circles.map((c) => {
      if (c.mode === 'evergreen-daily' && c.evergreenPoolKeys && c.evergreenPoolKeys.length > 0) {
        return {
          ...c,
          itemKeys: selectDailyEvergreenKeys(c.evergreenPoolKeys, c.limit, today),
        };
      }
      return c;
    });
    const savedKeys = [...savedSet].filter((k) => Boolean(payload?.items[k]));
    if (savedKeys.length > 0) {
      resolved.push({
        id: GEMERKT_ID,
        label: 'Gemerkt',
        mode: 'curated',
        limit: savedKeys.length,
        itemKeys: savedKeys,
      });
    }
    return resolved;
  }

  function updateStripState(): void {
    const circles = bar.querySelectorAll<HTMLButtonElement>('[data-story-circle]');
    for (const btn of circles) {
      const id = btn.dataset.storyCircle || '';
      if (id === GEMERKT_ID) {
        const count = savedSet.size;
        btn.hidden = count === 0;
        if (savedCountEl) savedCountEl.textContent = String(count);
        btn.dataset.unread = count > 0 ? 'true' : 'false';
        continue;
      }
      const keys = (btn.dataset.itemKeys || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const hasUnread = keys.some((k) => !seenSet.has(k));
      btn.dataset.unread = hasUnread ? 'true' : 'false';
    }
  }

  async function ensurePayload(): Promise<StoriesIndexPayload | null> {
    if (payload) return payload;
    if (!loadPromise) {
      loadPromise = fetch('/stories-index.json')
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json() as Promise<StoriesIndexPayload>;
        })
        .then((data) => {
          payload = data;
          return data;
        })
        .catch((err) => {
          console.error('Stories index konnte nicht geladen werden:', err);
          loadPromise = null;
          return null;
        });
    }
    return loadPromise;
  }

  function stopVideo(): void {
    if (!videoEl) return;
    videoEl.pause();
    videoEl.removeAttribute('src');
    videoEl.removeAttribute('poster');
    if (trackEl) {
      trackEl.removeAttribute('src');
    }
    videoEl.load();
  }

  function setBtnLabel(btn: HTMLButtonElement | null, text: string): void {
    if (!btn) return;
    const label = btn.querySelector<HTMLElement>('[data-btn-label]');
    if (label) label.textContent = text;
    else btn.textContent = text;
  }

  function setSheetOpen(open: boolean): void {
    state.sheetOpen = open;
    if (panelEl) panelEl.dataset.sheetOpen = String(open);
    if (readMoreBtn) readMoreBtn.setAttribute('aria-expanded', String(open));
    if (sheetToggleBtn) sheetToggleBtn.setAttribute('aria-expanded', String(open));
  }

  function updateVideoControlLabels(): void {
    if (!videoEl) return;
    const playing = !videoEl.paused && !videoEl.ended;
    if (playBtn) {
      playBtn.setAttribute('aria-label', playing ? 'Video pausieren' : 'Video abspielen');
      playBtn.dataset.playing = String(playing);
    }
    if (muteBtn) {
      muteBtn.setAttribute('aria-label', state.muted ? 'Ton einschalten' : 'Ton ausschalten');
      muteBtn.dataset.muted = String(state.muted);
      setBtnLabel(muteBtn, state.muted ? 'Ton aktivieren' : 'Ton an');
    }
  }

  function toggleMute(): void {
    if (!videoEl || videoEl.hidden) return;
    state.muted = !state.muted;
    videoEl.muted = state.muted;
    if (!state.muted && (videoEl.paused || videoEl.ended)) {
      void videoEl.play().catch(() => {});
    }
    updateVideoControlLabels();
    if (liveEl) {
      liveEl.textContent = state.muted ? 'Ton ausgeschaltet' : 'Ton eingeschaltet';
    }
  }

  function populatePeekSlide(
    backdrop: HTMLElement | null,
    img: HTMLImageElement | null,
    target: AdjacentStoryTarget | null
  ): void {
    const item = target && payload ? payload.items[target.itemKey] : undefined;
    const src = item ? item.posterUrl || (item.mediaType === 'image' ? item.mediaUrl : '') : '';
    if (backdrop) {
      backdrop.style.backgroundImage = src ? `url("${src}")` : 'none';
    }
    if (img) {
      if (src) {
        img.src = src;
        img.hidden = false;
      } else {
        img.hidden = true;
        img.removeAttribute('src');
      }
    }
  }

  function resetTrackPosition(): void {
    if (!trackWrapEl) return;
    trackWrapEl.classList.remove('is-animating');
    trackWrapEl.style.transform = 'translate3d(0, 0, 0)';
  }

  function finishPendingSlide(): void {
    if (!pendingSlideFinish) return;
    const fn = pendingSlideFinish;
    pendingSlideFinish = null;
    if (slideTimer !== null) {
      window.clearTimeout(slideTimer);
      slideTimer = null;
    }
    fn();
  }

  function updateUrl(mode: 'push' | 'replace' | 'clear', itemKey?: string): void {
    const url = new URL(window.location.href);
    if (mode === 'clear') {
      url.searchParams.delete('story');
      url.searchParams.delete('item');
      if (pushedHistory) {
        pushedHistory = false;
        window.history.replaceState({}, '', url.pathname + url.search + url.hash);
      }
      return;
    }
    url.searchParams.set('story', state.circleId);
    if (itemKey) url.searchParams.set('item', itemKey);
    const target = url.pathname + url.search + url.hash;
    if (mode === 'push') {
      pushedHistory = true;
      window.history.pushState({ storyOpen: true }, '', target);
    } else {
      window.history.replaceState({ storyOpen: true }, '', target);
    }
  }

  function renderTabs(circles: StoriesCirclePayload[]): void {
    if (!tabsEl) return;
    tabsEl.replaceChildren();
    for (const c of circles) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'stories-tab-btn';
      btn.textContent = c.label;
      btn.dataset.circleTab = c.id;
      btn.setAttribute('aria-pressed', String(c.id === state.circleId));
      btn.addEventListener('click', () => {
        openCircle(c.id, undefined, 'replace');
      });
      tabsEl.appendChild(btn);
    }
  }

  function renderProgress(circle: StoriesCirclePayload): void {
    if (!progressEl) return;
    progressEl.replaceChildren();
    circle.itemKeys.forEach((key, idx) => {
      const seg = document.createElement('button');
      seg.type = 'button';
      seg.className = 'stories-progress-seg';
      seg.setAttribute('aria-label', `Beitrag ${idx + 1} von ${circle.itemKeys.length}`);
      if (idx < state.index) seg.dataset.state = 'done';
      else if (idx === state.index) seg.dataset.state = 'active';
      else seg.dataset.state = 'todo';
      seg.addEventListener('click', () => {
        finishPendingSlide();
        state.index = idx;
        setSheetOpen(false);
        renderCurrent('replace');
      });
      progressEl.appendChild(seg);
      void key;
    });
  }

  function updateSaveButton(itemKey: string): void {
    if (!saveBtn) return;
    const saved = savedSet.has(itemKey);
    saveBtn.setAttribute('aria-pressed', String(saved));
    saveBtn.dataset.saved = String(saved);
    saveBtn.setAttribute('aria-label', saved ? 'Aus Merkliste entfernen' : 'Merken');
    setBtnLabel(saveBtn, saved ? 'Gemerkt' : 'Merken');
  }

  function renderCurrent(urlMode: 'push' | 'replace' = 'replace'): void {
    const circles = getResolvedCircles();
    const circle = circles.find((c) => c.id === state.circleId) || circles[0];
    if (!circle || !payload) {
      closeViewer(true);
      return;
    }
    state.circleId = circle.id;
    if (state.index < 0) state.index = 0;
    if (state.index >= circle.itemKeys.length) state.index = circle.itemKeys.length - 1;

    const itemKey = circle.itemKeys[state.index];
    const item: StoryItem | undefined = payload.items[itemKey];
    if (!item) return;

    seenSet.add(item.key);
    writeStringList(SEEN_KEY, [...seenSet]);
    updateStripState();

    renderTabs(circles);
    renderProgress(circle);

    if (circleLabelEl) circleLabelEl.textContent = circle.label;
    if (counterEl) counterEl.textContent = `${state.index + 1} / ${circle.itemKeys.length}`;
    if (liveEl) {
      liveEl.textContent = `${circle.label}, Beitrag ${state.index + 1} von ${circle.itemKeys.length}: ${item.title}`;
    }

    const backdropSrc = item.posterUrl || (item.mediaType === 'image' ? item.mediaUrl : '');
    if (backdropEl) {
      backdropEl.style.backgroundImage = backdropSrc ? `url("${backdropSrc}")` : 'none';
    }
    if (stageEl) {
      stageEl.dataset.hasVideo = String(item.mediaType === 'video');
    }

    if (item.mediaType === 'video' && videoEl && imgEl) {
      imgEl.hidden = true;
      imgEl.removeAttribute('src');
      videoEl.hidden = false;
      videoEl.muted = state.muted;
      videoEl.preload = 'auto';
      if (item.posterUrl) videoEl.poster = item.posterUrl;
      else videoEl.removeAttribute('poster');
      if (trackEl) {
        if (item.subtitleUrl) {
          trackEl.src = item.subtitleUrl;
        } else {
          trackEl.removeAttribute('src');
        }
      }
      if (videoEl.getAttribute('src') !== item.mediaUrl) {
        videoEl.src = item.mediaUrl;
        videoEl.load();
      }
      if (videoControlsEl) videoControlsEl.hidden = false;
      if (!prefersReducedMotion()) {
        const playPromise = videoEl.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            updateVideoControlLabels();
          });
        }
      }
      updateVideoControlLabels();
    } else if (imgEl && videoEl) {
      stopVideo();
      videoEl.hidden = true;
      if (videoControlsEl) videoControlsEl.hidden = true;
      imgEl.hidden = false;
      imgEl.src = item.mediaUrl;
      imgEl.alt = item.mediaAlt;
    }

    if (badgeEl) badgeEl.textContent = item.badge;
    if (metaEl) {
      const metaParts = [item.dateLabel, item.location].filter(Boolean);
      metaEl.textContent = metaParts.join(' · ');
      metaEl.hidden = metaParts.length === 0;
    }
    if (titleEl) titleEl.textContent = item.title;
    if (teaserEl) teaserEl.textContent = item.teaser;
    if (tagsEl) {
      tagsEl.replaceChildren();
      for (const tag of item.tags.slice(0, 5)) {
        const a = document.createElement('a');
        a.className = 'stories-tag';
        a.href = `/suche?q=${encodeURIComponent(tag)}`;
        a.textContent = `#${tag}`;
        tagsEl.appendChild(a);
      }
      tagsEl.hidden = item.tags.length === 0;
    }
    if (detailLink) detailLink.href = item.href;
    if (discussLink) {
      if (item.discussionUrl) {
        discussLink.href = item.discussionUrl;
        discussLink.hidden = false;
      } else {
        discussLink.hidden = true;
      }
    }
    updateSaveButton(item.key);

    setSheetOpen(state.sheetOpen);

    const prevTarget = getAdjacentStoryTarget(circles, state.circleId, state.index, -1);
    const nextTarget = getAdjacentStoryTarget(circles, state.circleId, state.index, 1);
    populatePeekSlide(backdropPrevEl, imgPrevEl, prevTarget);
    populatePeekSlide(backdropNextEl, imgNextEl, nextTarget);
    resetTrackPosition();

    if (prevBtn) prevBtn.disabled = !prevTarget;
    if (nextBtn) nextBtn.disabled = !nextTarget;

    updateUrl(urlMode, item.key);
  }

  async function openCircle(
    circleId: string,
    targetItemKey?: string,
    urlMode: 'push' | 'replace' = 'push'
  ): Promise<void> {
    const data = await ensurePayload();
    if (!data) return;
    const circles = getResolvedCircles();
    const circle = circles.find((c) => c.id === circleId) || circles[0];
    if (!circle || circle.itemKeys.length === 0) return;

    finishPendingSlide();
    state.circleId = circle.id;
    state.sheetOpen = false;
    const foundIdx = targetItemKey ? circle.itemKeys.indexOf(targetItemKey) : -1;
    state.index = foundIdx >= 0 ? foundIdx : 0;

    if (!dialog.open) {
      dialog.showModal();
      document.documentElement.classList.add('stories-modal-open');
    }
    renderCurrent(urlMode);
  }

  function closeViewer(fromPopState = false): void {
    finishPendingSlide();
    resetTrackPosition();
    stopVideo();
    if (dialog.open) {
      dialog.close();
    }
    document.documentElement.classList.remove('stories-modal-open');
    if (!fromPopState) {
      updateUrl('clear');
    } else {
      pushedHistory = false;
    }
    if (savedCircleBtn && state.circleId === GEMERKT_ID && savedSet.size === 0) {
      savedCircleBtn.hidden = true;
    }
  }

  function applyTarget(target: AdjacentStoryTarget): void {
    state.circleId = target.circleId;
    state.index = target.index;
    state.sheetOpen = false;
    renderCurrent('replace');
  }

  function animateStep(delta: -1 | 1): void {
    if (pendingSlideFinish) {
      finishPendingSlide();
    }
    const target = getAdjacentStoryTarget(getResolvedCircles(), state.circleId, state.index, delta);
    if (!target) {
      resetTrackPosition();
      return;
    }
    if (prefersReducedMotion() || !trackWrapEl || !stageEl) {
      applyTarget(target);
      return;
    }

    const width = stageEl.clientWidth || 360;
    const done = () => {
      if (!pendingSlideFinish) return;
      pendingSlideFinish = null;
      if (slideTimer !== null) {
        window.clearTimeout(slideTimer);
        slideTimer = null;
      }
      resetTrackPosition();
      applyTarget(target);
    };
    pendingSlideFinish = done;
    trackWrapEl.addEventListener('transitionend', done, { once: true });
    slideTimer = window.setTimeout(done, 280);
    trackWrapEl.classList.add('is-animating');
    trackWrapEl.style.transform = `translate3d(${delta > 0 ? -width : width}px, 0, 0)`;
  }

  function stepCircle(delta: number): void {
    const circles = getResolvedCircles();
    const idx = circles.findIndex((c) => c.id === state.circleId);
    if (idx === -1 || circles.length < 2) return;
    const nextIdx = (idx + delta + circles.length) % circles.length;
    openCircle(circles[nextIdx].id, undefined, 'replace');
  }

  function toggleSaveCurrent(): void {
    const circles = getResolvedCircles();
    const circle = circles.find((c) => c.id === state.circleId);
    const itemKey = circle?.itemKeys[state.index];
    if (!itemKey) return;
    if (savedSet.has(itemKey)) {
      savedSet.delete(itemKey);
    } else {
      savedSet.add(itemKey);
    }
    writeStringList(SAVED_KEY, [...savedSet]);
    updateStripState();
    updateSaveButton(itemKey);
    renderTabs(getResolvedCircles());
  }

  async function shareCurrent(): Promise<void> {
    if (!shareBtn) return;
    const url = window.location.href;
    const title = titleEl?.textContent || 'OK Lab Karlsruhe';
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
    } catch {
      // User cancelled share or share unavailable — fall through to clipboard
    }
    try {
      await navigator.clipboard.writeText(url);
      setBtnLabel(shareBtn, 'Kopiert');
      if (shareResetTimer !== null) window.clearTimeout(shareResetTimer);
      shareResetTimer = window.setTimeout(() => {
        setBtnLabel(shareBtn, 'Teilen');
        shareResetTimer = null;
      }, 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  }

  bar.addEventListener('click', (e) => {
    const target = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>(
      '[data-story-circle]'
    );
    if (!target) return;
    const circleId = target.dataset.storyCircle;
    if (circleId) {
      openCircle(circleId, undefined, 'push');
    }
  });

  closeBtn?.addEventListener('click', () => closeViewer(false));
  prevBtn?.addEventListener('click', () => animateStep(-1));
  nextBtn?.addEventListener('click', () => animateStep(1));
  tapPrev?.addEventListener('click', () => {
    if (Date.now() < suppressClickUntil) return;
    animateStep(-1);
  });
  tapNext?.addEventListener('click', () => {
    if (Date.now() < suppressClickUntil) return;
    animateStep(1);
  });
  saveBtn?.addEventListener('click', toggleSaveCurrent);
  shareBtn?.addEventListener('click', () => {
    void shareCurrent();
  });
  captionEl?.addEventListener('click', (e) => {
    if ((e.target as Element | null)?.closest('a')) return;
    if (window.getSelection()?.toString()) return;
    if (!state.sheetOpen) {
      setSheetOpen(true);
    } else if (e.target === readMoreBtn || !(e.target as Element | null)?.closest('button')) {
      setSheetOpen(false);
    }
  });
  sheetToggleBtn?.addEventListener('click', () => {
    setSheetOpen(false);
  });

  playBtn?.addEventListener('click', () => {
    if (!videoEl || videoEl.hidden) return;
    if (videoEl.paused || videoEl.ended) {
      void videoEl.play().catch(() => {});
    } else {
      videoEl.pause();
    }
    updateVideoControlLabels();
  });

  muteBtn?.addEventListener('click', toggleMute);

  stageEl?.addEventListener('click', (e) => {
    if (Date.now() < suppressClickUntil) return;
    const target = e.target as Element | null;
    if (
      target?.closest(
        'button, a, [data-stories-overlay-actions], [data-stories-video-controls], [data-stories-progress]'
      )
    ) {
      return;
    }
    if (state.sheetOpen && window.innerWidth < 768) {
      setSheetOpen(false);
      return;
    }
    if (videoEl && !videoEl.hidden) {
      toggleMute();
    }
  });

  videoEl?.addEventListener('play', updateVideoControlLabels);
  videoEl?.addEventListener('pause', updateVideoControlLabels);
  videoEl?.addEventListener('ended', updateVideoControlLabels);

  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    closeViewer(false);
  });

  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) {
      closeViewer(false);
    }
  });

  dialog.addEventListener('keydown', (e) => {
    if (!dialog.open) return;
    const activeTag = (document.activeElement?.tagName || '').toLowerCase();
    const onInteractive = activeTag === 'button' || activeTag === 'a' || activeTag === 'input';

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      animateStep(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      animateStep(-1);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      stepCircle(1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      stepCircle(-1);
    } else if ((e.key === 'm' || e.key === 'M') && videoEl && !videoEl.hidden) {
      e.preventDefault();
      muteBtn?.click();
    } else if (e.key === 'b' || e.key === 'B') {
      e.preventDefault();
      toggleSaveCurrent();
    } else if (e.key === ' ' && !onInteractive && videoEl && !videoEl.hidden) {
      e.preventDefault();
      playBtn?.click();
    }
  });

  if (stageEl) {
    let activePointerId: number | null = null;
    let startX = 0;
    let startY = 0;
    let startTime = 0;
    let dragDx = 0;
    let dragDy = 0;
    let axis: 'x' | 'y' | null = null;

    stageEl.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const target = e.target as Element | null;
      if (
        target?.closest(
          '[data-stories-overlay-actions], [data-stories-video-controls], [data-stories-progress], [data-stories-panel]'
        )
      ) {
        return;
      }
      if (pendingSlideFinish) {
        finishPendingSlide();
      }
      activePointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      startTime = performance.now();
      dragDx = 0;
      dragDy = 0;
      axis = null;
    });

    stageEl.addEventListener('pointermove', (e) => {
      if (activePointerId !== e.pointerId) return;
      dragDx = e.clientX - startX;
      dragDy = e.clientY - startY;

      if (!axis) {
        if (Math.hypot(dragDx, dragDy) < 8) return;
        axis = Math.abs(dragDx) >= Math.abs(dragDy) ? 'x' : 'y';
        if (axis === 'x') {
          try {
            stageEl.setPointerCapture(e.pointerId);
          } catch {
            // Ignore capture failures on synthetic pointers
          }
          trackWrapEl?.classList.remove('is-animating');
        }
      }

      if (axis === 'x' && trackWrapEl) {
        const dir: -1 | 1 = dragDx < 0 ? 1 : -1;
        const hasNeighbor = Boolean(
          getAdjacentStoryTarget(getResolvedCircles(), state.circleId, state.index, dir)
        );
        const offset = hasNeighbor ? dragDx : dragDx * 0.28;
        trackWrapEl.style.transform = `translate3d(${offset}px, 0, 0)`;
      }
    });

    stageEl.addEventListener(
      'touchmove',
      (e) => {
        if (axis === 'x') {
          e.preventDefault();
        }
      },
      { passive: false }
    );

    const endDrag = (e: PointerEvent, cancelled: boolean) => {
      if (activePointerId !== e.pointerId) return;
      const lockedAxis = axis;
      const dx = dragDx;
      const dy = dragDy;
      const dt = Math.max(1, performance.now() - startTime);
      activePointerId = null;
      axis = null;

      if (lockedAxis === 'x') {
        suppressClickUntil = Date.now() + 350;
        const width = stageEl.clientWidth || 360;
        const threshold = Math.min(width * 0.22, 80);
        const velocity = dx / dt;
        const dir: -1 | 1 = dx < 0 ? 1 : -1;
        const hasNeighbor = Boolean(
          getAdjacentStoryTarget(getResolvedCircles(), state.circleId, state.index, dir)
        );
        const shouldAdvance =
          !cancelled &&
          hasNeighbor &&
          (Math.abs(dx) >= threshold || (Math.abs(velocity) > 0.45 && Math.abs(dx) > 20));

        if (shouldAdvance) {
          animateStep(dir);
        } else if (trackWrapEl) {
          trackWrapEl.classList.add('is-animating');
          trackWrapEl.style.transform = 'translate3d(0, 0, 0)';
        }
        return;
      }

      if (!cancelled && lockedAxis === 'y') {
        suppressClickUntil = Date.now() + 350;
        if (dy <= -55 && !state.sheetOpen) {
          setSheetOpen(true);
        } else if (dy >= 55 && state.sheetOpen) {
          setSheetOpen(false);
        }
      }
    };

    stageEl.addEventListener('pointerup', (e) => endDrag(e, false));
    stageEl.addEventListener('pointercancel', (e) => endDrag(e, true));
  }

  window.addEventListener('popstate', () => {
    const params = new URLSearchParams(window.location.search);
    const story = params.get('story');
    if (!story && dialog.open) {
      closeViewer(true);
    } else if (story) {
      void openCircle(story, params.get('item') || undefined, 'replace');
    }
  });

  updateStripState();

  const initialParams = new URLSearchParams(window.location.search);
  const initialStory = initialParams.get('story');
  if (initialStory) {
    void openCircle(initialStory, initialParams.get('item') || undefined, 'replace');
  }
}
