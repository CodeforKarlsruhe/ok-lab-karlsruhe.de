import {
  STORY_AUTO_ADVANCE_MS,
  STORY_HELP_IDLE_MS,
  clampProgress,
  getAdjacentCircleTarget,
  getAdjacentStoryTarget,
  getHighlightPreviewList,
  selectDailyEvergreenKeys,
  type AdjacentStoryTarget,
  type StoriesCirclePayload,
  type StoriesIndexPayload,
  type StoryItem,
} from '../utils/stories';
import {
  BOOKMARKS_CHANGE_EVENT,
  BOOKMARKS_STORAGE_KEY,
  readBookmarkKeys,
  toggleBookmarkKey,
} from '../utils/bookmarks';

const SEEN_KEY = 'oklab_seen_stories';
const HELP_SEEN_KEY = 'oklab_stories_help_seen';
const HOLD_DELAY_MS = 180;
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

function isSafeBackdropUrl(src: string): boolean {
  return src.startsWith('/') && !src.startsWith('//') && !/["'()\r\n]/.test(src);
}

export function initStoriesViewer(): void {
  const barNode = document.querySelector<HTMLElement>('[data-stories-bar]');
  const dialogNode = document.getElementById('stories-viewer') as HTMLDialogElement | null;
  if (!barNode || !dialogNode) return;
  if (dialogNode.dataset.initialized === 'true') return;
  dialogNode.dataset.initialized = 'true';
  const bar: HTMLElement = barNode;
  const dialog: HTMLDialogElement = dialogNode;

  const savedCircleBtn = bar.querySelector<HTMLButtonElement>('[data-story-circle="gemerkt"]');
  const savedCountEl = bar.querySelector<HTMLElement>('[data-saved-count]');
  const progressEl = dialog.querySelector<HTMLElement>('[data-stories-progress]');
  const circleLabelEl = dialog.querySelector<HTMLElement>('[data-stories-circle-label]');
  const progressPrevEl = dialog.querySelector<HTMLElement>('[data-stories-progress-prev]');
  const circleLabelPrevEl = dialog.querySelector<HTMLElement>('[data-stories-circle-label-prev]');
  const progressNextEl = dialog.querySelector<HTMLElement>('[data-stories-progress-next]');
  const circleLabelNextEl = dialog.querySelector<HTMLElement>('[data-stories-circle-label-next]');
  const liveEl = dialog.querySelector<HTMLElement>('[data-stories-live]');
  const topbarEl = dialog.querySelector<HTMLElement>('[data-stories-topbar]');
  const shellEl = dialog.querySelector<HTMLElement>('[data-stories-shell]');
  const cardEl = dialog.querySelector<HTMLElement>('[data-stories-card]');
  const stageEl = dialog.querySelector<HTMLElement>('[data-stories-stage]');
  const cubeViewportEl = dialog.querySelector<HTMLElement>('[data-stories-cube-viewport]');
  const trackWrapEl = dialog.querySelector<HTMLElement>('[data-stories-track-wrap]');
  const slideCurrentEl = dialog.querySelector<HTMLElement>('[data-stories-slide-current]');
  const backdropPrevEl = dialog.querySelector<HTMLElement>('[data-stories-backdrop-prev]');
  const imgPrevEl = dialog.querySelector<HTMLImageElement>('[data-stories-img-prev]');
  const backdropNextEl = dialog.querySelector<HTMLElement>('[data-stories-backdrop-next]');
  const imgNextEl = dialog.querySelector<HTMLImageElement>('[data-stories-img-next]');
  const backdropEl = dialog.querySelector<HTMLElement>('[data-stories-backdrop]');
  const imgEl = dialog.querySelector<HTMLImageElement>('[data-stories-img]');
  const videoEl = dialog.querySelector<HTMLVideoElement>('[data-stories-video]');
  const trackEl = dialog.querySelector<HTMLTrackElement>('[data-stories-track]');
  const muteBtn = dialog.querySelector<HTMLButtonElement>('[data-stories-mute]');
  const closeMobileBtn = dialog.querySelector<HTMLButtonElement>('[data-stories-close-mobile]');
  const centerControlsEl = dialog.querySelector<HTMLElement>('[data-stories-center-controls]');
  const centerMuteBtn = dialog.querySelector<HTMLButtonElement>('[data-stories-center-mute]');
  const centerPlayBtn = dialog.querySelector<HTMLButtonElement>('[data-stories-center-play]');
  const prevBtn = dialog.querySelector<HTMLButtonElement>('[data-stories-prev]');
  const nextBtn = dialog.querySelector<HTMLButtonElement>('[data-stories-next]');
  const previewsPrevEl = dialog.querySelector<HTMLElement>('[data-stories-previews-prev]');
  const previewsNextEl = dialog.querySelector<HTMLElement>('[data-stories-previews-next]');
  const closeBtn = dialog.querySelector<HTMLButtonElement>('[data-stories-close]');
  const captionEl = dialog.querySelector<HTMLElement>('[data-stories-caption]');
  const readMoreBtn = dialog.querySelector<HTMLButtonElement>('[data-stories-readmore]');
  const panelEl = dialog.querySelector<HTMLElement>('[data-stories-panel]');
  const helpOverlayEl = dialog.querySelector<HTMLElement>('[data-stories-help]');

  const peekPrevEls = {
    backdrop: backdropPrevEl,
    img: imgPrevEl,
    progressWrap: dialog.querySelector<HTMLElement>('[data-stories-progress-wrap-prev]'),
    progress: progressPrevEl,
    label: circleLabelPrevEl,
    actions: dialog.querySelector<HTMLElement>('[data-stories-peek-actions-prev]'),
    save: dialog.querySelector<HTMLElement>('[data-stories-peek-save-prev]'),
    panel: dialog.querySelector<HTMLElement>('[data-stories-peek-panel-prev]'),
    badge: dialog.querySelector<HTMLElement>('[data-stories-badge-prev]'),
    date: dialog.querySelector<HTMLElement>('[data-stories-date-prev]'),
    title: dialog.querySelector<HTMLElement>('[data-stories-title-prev]'),
    teaser: dialog.querySelector<HTMLElement>('[data-stories-teaser-prev]'),
  };
  const peekNextEls = {
    backdrop: backdropNextEl,
    img: imgNextEl,
    progressWrap: dialog.querySelector<HTMLElement>('[data-stories-progress-wrap-next]'),
    progress: progressNextEl,
    label: circleLabelNextEl,
    actions: dialog.querySelector<HTMLElement>('[data-stories-peek-actions-next]'),
    save: dialog.querySelector<HTMLElement>('[data-stories-peek-save-next]'),
    panel: dialog.querySelector<HTMLElement>('[data-stories-peek-panel-next]'),
    badge: dialog.querySelector<HTMLElement>('[data-stories-badge-next]'),
    date: dialog.querySelector<HTMLElement>('[data-stories-date-next]'),
    title: dialog.querySelector<HTMLElement>('[data-stories-title-next]'),
    teaser: dialog.querySelector<HTMLElement>('[data-stories-teaser-next]'),
  };

  const badgeEl = dialog.querySelector<HTMLElement>('[data-stories-badge]');
  const dateEl = dialog.querySelector<HTMLElement>('[data-stories-date]');
  const locationEl = dialog.querySelector<HTMLElement>('[data-stories-location]');
  const locationTextEl = dialog.querySelector<HTMLElement>('[data-location-text]');
  const titleEl = dialog.querySelector<HTMLElement>('[data-stories-title]');
  const teaserEl = dialog.querySelector<HTMLElement>('[data-stories-teaser]');
  const tagsEl = dialog.querySelector<HTMLElement>('[data-stories-tags]');
  const detailLink = dialog.querySelector<HTMLAnchorElement>('[data-stories-detail]');
  const saveBtn = dialog.querySelector<HTMLButtonElement>('[data-stories-save]');
  const shareBtn = dialog.querySelector<HTMLButtonElement>('[data-stories-share]');

  let payload: StoriesIndexPayload | null = null;
  let loadPromise: Promise<StoriesIndexPayload | null> | null = null;
  const savedSet = new Set<string>(readBookmarkKeys());
  const seenSet = new Set<string>(readStringList(SEEN_KEY));
  let pushedHistory = false;
  let shareResetTimer: number | null = null;
  let suppressClickUntil = 0;
  let pendingSlide: {
    target: AdjacentStoryTarget;
    onTransitionEnd: (e: TransitionEvent) => void;
    timer: number;
  } | null = null;

  let autoElapsedMs = 0;
  let autoLastTick = 0;
  let autoRafId: number | null = null;
  let isManualPaused = false;
  let isHoldPaused = false;
  let isDragging = false;
  let holdTimer: number | null = null;
  let videoWasPlayingBeforeHold = false;
  let activeProgressSeg: HTMLElement | null = null;

  let isHelpOpen = false;
  let helpIdleTimer: number | null = null;
  let videoWasPlayingBeforeHelp = false;
  let activeFlipAnims: Animation[] = [];
  let isClosing = false;
  let closeTimer: number | null = null;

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
    autoLastTick = performance.now();
  }

  function hasSeenHelp(): boolean {
    try {
      return window.localStorage.getItem(HELP_SEEN_KEY) === '1';
    } catch {
      return true;
    }
  }

  function clearHelpIdleTimer(): void {
    if (helpIdleTimer !== null) {
      window.clearTimeout(helpIdleTimer);
      helpIdleTimer = null;
    }
  }

  function markHelpSeen(): void {
    clearHelpIdleTimer();
    try {
      window.localStorage.setItem(HELP_SEEN_KEY, '1');
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }

  function openHelpOverlay(): void {
    if (!dialog.open || isHelpOpen || state.sheetOpen || isHoldPaused || isDragging) return;
    isHelpOpen = true;
    markHelpSeen();
    videoWasPlayingBeforeHelp = Boolean(
      videoEl && !videoEl.hidden && !videoEl.paused && !videoEl.ended
    );
    if (videoWasPlayingBeforeHelp) {
      videoEl?.pause();
    }
    if (helpOverlayEl) {
      helpOverlayEl.hidden = false;
      helpOverlayEl.focus();
    }
  }

  function closeHelpOverlay(): void {
    if (!isHelpOpen) return;
    isHelpOpen = false;
    if (helpOverlayEl) {
      helpOverlayEl.hidden = true;
    }
    suppressClickUntil = Date.now() + 350;
    autoLastTick = performance.now();
    if (videoWasPlayingBeforeHelp && !isManualPaused && videoEl && !videoEl.hidden) {
      void videoEl.play().catch(() => {});
    }
  }

  function scheduleHelpIfFirstTime(): void {
    if (hasSeenHelp() || isHelpOpen || !dialog.open) return;
    clearHelpIdleTimer();
    helpIdleTimer = window.setTimeout(() => {
      helpIdleTimer = null;
      openHelpOverlay();
    }, STORY_HELP_IDLE_MS);
  }

  function clearHoldTimer(): void {
    if (holdTimer !== null) {
      window.clearTimeout(holdTimer);
      holdTimer = null;
    }
  }

  function startHoldPause(): void {
    if (!dialog.open || isHelpOpen || isDragging || isHoldPaused) return;
    isHoldPaused = true;
    markHelpSeen();
    if (cardEl) cardEl.dataset.holdPaused = 'true';
    videoWasPlayingBeforeHold = Boolean(
      videoEl && !videoEl.hidden && !videoEl.paused && !videoEl.ended
    );
    if (videoWasPlayingBeforeHold) {
      videoEl?.pause();
    }
  }

  function endHoldPause(): void {
    clearHoldTimer();
    if (!isHoldPaused) return;
    isHoldPaused = false;
    if (cardEl) cardEl.dataset.holdPaused = 'false';
    suppressClickUntil = Date.now() + 400;
    autoLastTick = performance.now();
    if (videoWasPlayingBeforeHold && !isManualPaused && videoEl && !videoEl.hidden) {
      void videoEl.play().catch(() => {});
    }
  }

  function stopAutoLoop(): void {
    if (autoRafId !== null) {
      window.cancelAnimationFrame(autoRafId);
      autoRafId = null;
    }
  }

  function isDesktopMode(): boolean {
    return window.innerWidth >= 768;
  }

  function syncPanelMount(): void {
    if (!panelEl) return;
    if (isDesktopMode()) {
      if (cardEl && panelEl.parentElement !== cardEl) {
        cardEl.insertBefore(panelEl, helpOverlayEl || null);
      }
    } else if (slideCurrentEl && panelEl.parentElement !== slideCurrentEl) {
      slideCurrentEl.appendChild(panelEl);
    }
  }

  function cancelFlipAnims(): void {
    for (const anim of activeFlipAnims) {
      try {
        anim.cancel();
      } catch {
        // Ignore already-finished animations
      }
    }
    activeFlipAnims = [];
  }

  function shouldAutoAdvancePause(): boolean {
    return (
      !dialog.open ||
      (!isDesktopMode() && state.sheetOpen) ||
      isHelpOpen ||
      isHoldPaused ||
      isManualPaused ||
      isDragging ||
      document.visibilityState === 'hidden' ||
      prefersReducedMotion() ||
      Boolean(pendingSlide)
    );
  }

  function tickAutoAdvance(now: number): void {
    autoRafId = null;
    if (!dialog.open) return;

    const isVideo = Boolean(videoEl && !videoEl.hidden);
    if (isVideo && videoEl) {
      const progress =
        videoEl.duration > 0 ? clampProgress(videoEl.currentTime, videoEl.duration) : 0;
      activeProgressSeg?.style.setProperty('--story-progress', String(progress));
      autoLastTick = now;
    } else {
      if (!shouldAutoAdvancePause()) {
        autoElapsedMs += Math.max(0, Math.min(now - autoLastTick, 100));
      }
      autoLastTick = now;
      const progress = clampProgress(autoElapsedMs, STORY_AUTO_ADVANCE_MS);
      activeProgressSeg?.style.setProperty('--story-progress', String(progress));
      if (autoElapsedMs >= STORY_AUTO_ADVANCE_MS) {
        const next = getAdjacentStoryTarget(getResolvedCircles(), state.circleId, state.index, 1);
        if (next) {
          stepItem(1);
          return;
        }
        return;
      }
    }

    autoRafId = window.requestAnimationFrame(tickAutoAdvance);
  }

  function startAutoLoop(resetElapsed: boolean): void {
    stopAutoLoop();
    if (resetElapsed) {
      autoElapsedMs = 0;
      isManualPaused = false;
      activeProgressSeg?.style.setProperty('--story-progress', '0');
    }
    if (!dialog.open) return;
    autoLastTick = performance.now();
    autoRafId = window.requestAnimationFrame(tickAutoAdvance);
  }

  function resetCardVerticalOffset(): void {
    if (!cardEl) return;
    cardEl.classList.remove('is-y-animating');
    cardEl.style.transform = '';
    cardEl.style.opacity = '';
    cardEl.style.borderRadius = '';
  }

  function syncPlaybackControls(): void {
    const isVideo = Boolean(videoEl && !videoEl.hidden);

    for (const btn of [muteBtn, centerMuteBtn]) {
      if (!btn) continue;
      btn.hidden = !isVideo;
      btn.dataset.muted = String(state.muted);
      btn.setAttribute('aria-label', state.muted ? 'Ton einschalten' : 'Ton ausschalten');
    }

    if (centerControlsEl) {
      centerControlsEl.hidden = !isManualPaused;
    }
  }

  function setManualPaused(paused: boolean): void {
    isManualPaused = paused;
    const isVideo = Boolean(videoEl && !videoEl.hidden);
    if (isVideo && videoEl) {
      if (paused) {
        videoEl.pause();
      } else {
        void videoEl.play().catch(() => {});
      }
    }
    if (!paused) {
      autoLastTick = performance.now();
    }
    syncPlaybackControls();
    if (liveEl) {
      liveEl.textContent = paused ? 'Wiedergabe pausiert' : 'Wiedergabe fortgesetzt';
    }
  }

  function toggleManualPause(): void {
    setManualPaused(!isManualPaused);
  }

  function toggleMute(): void {
    if (!videoEl || videoEl.hidden) return;
    state.muted = !state.muted;
    videoEl.muted = state.muted;
    syncPlaybackControls();
    if (liveEl) {
      liveEl.textContent = state.muted ? 'Ton ausgeschaltet' : 'Ton eingeschaltet';
    }
  }

  function renderPeekProgress(
    container: HTMLElement | null,
    labelEl: HTMLElement | null,
    target: AdjacentStoryTarget | null,
    circles: StoriesCirclePayload[]
  ): void {
    if (container) container.replaceChildren();
    if (labelEl) labelEl.textContent = '';
    if (!target) return;
    const targetCircle = circles.find((c) => c.id === target.circleId);
    if (!targetCircle) return;
    if (labelEl) labelEl.textContent = targetCircle.label;
    if (!container) return;
    targetCircle.itemKeys.forEach((_key, idx) => {
      const seg = document.createElement('span');
      seg.className = 'stories-progress-seg';
      const fill = document.createElement('span');
      fill.className = 'stories-progress-fill';
      seg.appendChild(fill);
      if (idx < target.index) seg.dataset.state = 'done';
      else if (idx === target.index) {
        seg.dataset.state = 'active';
        seg.style.setProperty('--story-progress', '0');
      } else seg.dataset.state = 'todo';
      container.appendChild(seg);
    });
  }

  type PeekSlideEls = typeof peekPrevEls;

  function populatePeekSlide(
    els: PeekSlideEls,
    target: AdjacentStoryTarget | null,
    circles: StoriesCirclePayload[]
  ): void {
    const item = target && payload ? payload.items[target.itemKey] : undefined;
    const src = item ? item.posterUrl || (item.mediaType === 'image' ? item.mediaUrl : '') : '';
    if (els.backdrop) {
      els.backdrop.style.backgroundImage = isSafeBackdropUrl(src) ? `url("${src}")` : 'none';
    }
    if (els.img) {
      if (src) {
        els.img.src = src;
        els.img.hidden = false;
      } else {
        els.img.hidden = true;
        els.img.removeAttribute('src');
      }
    }
    if (els.progressWrap) els.progressWrap.hidden = !item;
    renderPeekProgress(els.progress, els.label, target, circles);

    if (els.actions) els.actions.hidden = !item;
    if (els.panel) els.panel.hidden = !item;
    if (!item) return;

    const saved = savedSet.has(item.key);
    if (els.save) {
      els.save.dataset.saved = String(saved);
      const saveLabel = els.save.querySelector<HTMLElement>('[data-btn-label]');
      if (saveLabel) saveLabel.textContent = saved ? 'Gemerkt' : 'Merken';
    }
    if (els.badge) els.badge.textContent = item.badge;
    if (els.date) {
      els.date.textContent = item.dateLabel || '';
      els.date.hidden = !item.dateLabel;
    }
    if (els.title) els.title.textContent = item.title;
    if (els.teaser) els.teaser.textContent = item.teaser;
  }

  function syncPeekSlides(circles: StoriesCirclePayload[]): void {
    populatePeekSlide(peekPrevEls, getAdjacentCircleTarget(circles, state.circleId, -1), circles);
    populatePeekSlide(peekNextEls, getAdjacentCircleTarget(circles, state.circleId, 1), circles);
  }

  function isCubeMode(): boolean {
    return window.innerWidth <= 767 && !prefersReducedMotion();
  }

  function setTrackOffset(dx: number, width: number): void {
    if (!trackWrapEl) return;
    if (isCubeMode()) {
      const w = Math.max(1, width);
      const half = w / 2;
      (cubeViewportEl || stageEl)?.style.setProperty('--cube-half', `${half}px`);
      const ratio = Math.max(-1, Math.min(1, dx / w));
      trackWrapEl.style.transform = `translateZ(${-half}px) rotateY(${ratio * 90}deg)`;
      return;
    }
    trackWrapEl.style.transform = `translate3d(${dx}px, 0, 0)`;
  }

  function resetTrackPosition(): void {
    if (cardEl) cardEl.dataset.dragging = 'false';
    if (!trackWrapEl) return;
    trackWrapEl.classList.remove('is-animating');
    setTrackOffset(0, stageEl?.clientWidth || window.innerWidth || 375);
  }

  function renderSidePreviews(circles: StoriesCirclePayload[]): void {
    if (!previewsPrevEl && !previewsNextEl) return;
    const { prev, next } = getHighlightPreviewList(circles, state.circleId, 2);

    const fillContainer = (
      container: HTMLElement | null,
      entries: typeof prev,
      direction: -1 | 1
    ) => {
      if (!container) return;
      container.replaceChildren();
      for (const entry of entries) {
        const firstKey = entry.circle.itemKeys[0];
        const item = firstKey && payload ? payload.items[firstKey] : undefined;
        const coverSrc = item
          ? item.posterUrl || (item.mediaType === 'image' ? item.mediaUrl : '')
          : '';
        const hasUnread = entry.circle.itemKeys.some((k) => !seenSet.has(k));

        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'stories-preview-card';
        card.dataset.distance = String(entry.distance);
        card.setAttribute('aria-label', `Highlight ${entry.circle.label} öffnen`);

        if (coverSrc) {
          const bg = document.createElement('img');
          bg.className = 'stories-preview-bg';
          bg.src = coverSrc;
          bg.alt = '';
          bg.decoding = 'async';
          bg.draggable = false;
          card.appendChild(bg);
        }

        const content = document.createElement('span');
        content.className = 'stories-preview-content';

        const avatar = document.createElement('span');
        avatar.className = 'stories-preview-avatar';
        avatar.dataset.unread = String(hasUnread);
        if (coverSrc) {
          const avImg = document.createElement('img');
          avImg.src = coverSrc;
          avImg.alt = '';
          avImg.decoding = 'async';
          avImg.draggable = false;
          avatar.appendChild(avImg);
        }
        content.appendChild(avatar);

        const label = document.createElement('span');
        label.className = 'stories-preview-label';
        label.textContent = entry.circle.label;
        content.appendChild(label);

        const count = document.createElement('span');
        count.className = 'stories-preview-count';
        const n = entry.circle.itemKeys.length;
        count.textContent = `${n} ${n === 1 ? 'Beitrag' : 'Beiträge'}`;
        content.appendChild(count);

        card.appendChild(content);
        card.addEventListener('click', () => {
          markHelpSeen();
          if (entry.distance === 1) {
            stepHighlight(direction, card);
          } else {
            const target: AdjacentStoryTarget = {
              circleId: entry.circle.id,
              index: 0,
              itemKey: entry.circle.itemKeys[0],
            };
            animateDesktopHighlightFlip(target, direction, card);
          }
        });
        container.appendChild(card);
      }
    };

    fillContainer(previewsPrevEl, prev, -1);
    fillContainer(previewsNextEl, next, 1);
  }

  function finishPendingSlide(): void {
    if (!pendingSlide) return;
    const { target, onTransitionEnd, timer } = pendingSlide;
    pendingSlide = null;
    window.clearTimeout(timer);
    trackWrapEl?.removeEventListener('transitionend', onTransitionEnd);
    resetTrackPosition();
    applyTarget(target);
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

  function renderProgress(circle: StoriesCirclePayload): void {
    if (!progressEl) return;
    progressEl.replaceChildren();
    activeProgressSeg = null;
    circle.itemKeys.forEach((key, idx) => {
      const seg = document.createElement('button');
      seg.type = 'button';
      seg.className = 'stories-progress-seg';
      seg.setAttribute('aria-label', `Beitrag ${idx + 1} von ${circle.itemKeys.length}`);
      const fill = document.createElement('span');
      fill.className = 'stories-progress-fill';
      seg.appendChild(fill);
      if (idx < state.index) seg.dataset.state = 'done';
      else if (idx === state.index) {
        seg.dataset.state = 'active';
        seg.style.setProperty('--story-progress', '0');
        activeProgressSeg = seg;
      } else seg.dataset.state = 'todo';
      seg.addEventListener('click', () => {
        markHelpSeen();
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

    renderProgress(circle);

    if (circleLabelEl) circleLabelEl.textContent = circle.label;
    if (liveEl) {
      liveEl.textContent = `${circle.label}, Beitrag ${state.index + 1} von ${circle.itemKeys.length}: ${item.title}`;
    }

    const backdropSrc = item.posterUrl || (item.mediaType === 'image' ? item.mediaUrl : '');
    if (backdropEl) {
      backdropEl.style.backgroundImage = isSafeBackdropUrl(backdropSrc)
        ? `url("${backdropSrc}")`
        : 'none';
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
      if (!prefersReducedMotion()) {
        const playPromise = videoEl.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            syncPlaybackControls();
          });
        }
      }
    } else if (imgEl && videoEl) {
      stopVideo();
      videoEl.hidden = true;
      imgEl.hidden = false;
      imgEl.src = item.mediaUrl;
      imgEl.alt = item.mediaAlt;
    }

    if (badgeEl) badgeEl.textContent = item.badge;
    if (dateEl) {
      dateEl.textContent = item.dateLabel || '';
      dateEl.hidden = !item.dateLabel;
    }
    if (locationEl && locationTextEl) {
      locationTextEl.textContent = item.location || '';
      locationEl.hidden = !item.location;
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
    updateSaveButton(item.key);

    setSheetOpen(state.sheetOpen);

    // Peek slides show adjacent highlights (with progress, actions & caption) so the whole cube face rotates.
    syncPeekSlides(circles);
    renderSidePreviews(circles);
    resetTrackPosition();

    const prevItemTarget = getAdjacentStoryTarget(circles, state.circleId, state.index, -1);
    const nextItemTarget = getAdjacentStoryTarget(circles, state.circleId, state.index, 1);
    if (prevBtn) prevBtn.disabled = !prevItemTarget;
    if (nextBtn) nextBtn.disabled = !nextItemTarget;

    startAutoLoop(true);
    syncPlaybackControls();
    updateUrl(urlMode, item.key);
  }

  function getCircleOriginRect(circleId: string): DOMRect | null {
    if (!circleId) return null;
    const escaped =
      typeof CSS !== 'undefined' && typeof CSS.escape === 'function'
        ? CSS.escape(circleId)
        : circleId.replace(/["\\]/g, '\\$&');
    const btn = bar.querySelector<HTMLElement>(`[data-story-circle="${escaped}"]`);
    if (!btn || btn.hidden) return null;
    const target = btn.querySelector<HTMLElement>('.story-ring') || btn;
    const rect = target.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const intersects =
      rect.bottom > 0 &&
      rect.top < window.innerHeight &&
      rect.right > 0 &&
      rect.left < window.innerWidth;
    return intersects ? rect : null;
  }

  function getChromeEls(): HTMLElement[] {
    return [topbarEl, prevBtn, nextBtn, previewsPrevEl, previewsNextEl].filter(
      (el): el is HTMLElement => Boolean(el)
    );
  }

  function animateOpenFromCircle(circleId: string): void {
    if (prefersReducedMotion() || !cardEl || typeof cardEl.animate !== 'function') return;
    const ringRect = getCircleOriginRect(circleId);
    if (!ringRect) return;
    const cardRect = cardEl.getBoundingClientRect();
    if (cardRect.width <= 0 || cardRect.height <= 0) return;

    const dx = ringRect.left + ringRect.width / 2 - (cardRect.left + cardRect.width / 2);
    const dy = ringRect.top + ringRect.height / 2 - (cardRect.top + cardRect.height / 2);
    const scale = Math.max(
      0.08,
      Math.min(ringRect.width / cardRect.width, ringRect.height / cardRect.height)
    );
    const endRadius = isDesktopMode() ? '16px' : '0px';

    activeFlipAnims.push(
      cardEl.animate(
        [
          {
            transform: `translate3d(${dx}px, ${dy}px, 0) scale(${scale})`,
            opacity: 0.25,
            borderRadius: '50%',
          },
          {
            transform: 'translate3d(0, 0, 0) scale(1)',
            opacity: 1,
            borderRadius: endRadius,
          },
        ],
        { duration: 280, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      )
    );

    for (const el of getChromeEls()) {
      if (typeof el.animate !== 'function') continue;
      activeFlipAnims.push(
        el.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 200,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        })
      );
    }
  }

  function finalizeClose(): void {
    if (closeTimer !== null) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
    }
    isClosing = false;
    cancelFlipAnims();
    finishPendingSlide();
    resetTrackPosition();
    resetCardVerticalOffset();
    if (dialog.open) {
      dialog.close();
    }
    document.documentElement.classList.remove('stories-modal-open');
    if (savedCircleBtn && state.circleId === GEMERKT_ID && savedSet.size === 0) {
      savedCircleBtn.hidden = true;
    }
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

    if (isClosing) {
      finalizeClose();
    }
    finishPendingSlide();
    state.circleId = circle.id;
    state.sheetOpen = false;
    const foundIdx = targetItemKey ? circle.itemKeys.indexOf(targetItemKey) : -1;
    state.index = foundIdx >= 0 ? foundIdx : 0;

    const wasClosed = !dialog.open;
    syncPanelMount();
    if (wasClosed) {
      resetCardVerticalOffset();
      dialog.showModal();
      document.documentElement.classList.add('stories-modal-open');
    }
    renderCurrent(urlMode);
    if (wasClosed) {
      if (urlMode === 'push') {
        animateOpenFromCircle(circle.id);
      }
      scheduleHelpIfFirstTime();
    }
  }

  function closeViewer(fromPopState = false): void {
    if (isClosing) {
      if (fromPopState) finalizeClose();
      return;
    }
    clearHelpIdleTimer();
    clearHoldTimer();
    stopAutoLoop();
    cancelFlipAnims();
    finishPendingSlide();
    isHelpOpen = false;
    isHoldPaused = false;
    isManualPaused = false;
    isDragging = false;
    if (helpOverlayEl) helpOverlayEl.hidden = true;
    if (centerControlsEl) centerControlsEl.hidden = true;
    if (cardEl) cardEl.dataset.holdPaused = 'false';
    stopVideo();
    if (!fromPopState) {
      updateUrl('clear');
    } else {
      pushedHistory = false;
    }

    if (
      !fromPopState &&
      dialog.open &&
      !prefersReducedMotion() &&
      cardEl &&
      typeof cardEl.animate === 'function'
    ) {
      const ringRect = getCircleOriginRect(state.circleId);
      if (ringRect) {
        isClosing = true;
        const currentTransform = cardEl.style.transform || 'translate3d(0, 0, 0) scale(1)';
        const currentOpacity = Number(cardEl.style.opacity || '1');
        const currentRadius = cardEl.style.borderRadius || (isDesktopMode() ? '16px' : '0px');
        cardEl.classList.remove('is-y-animating');
        cardEl.style.transform = '';
        const baseRect = cardEl.getBoundingClientRect();
        if (baseRect.width > 0 && baseRect.height > 0) {
          const dx = ringRect.left + ringRect.width / 2 - (baseRect.left + baseRect.width / 2);
          const dy = ringRect.top + ringRect.height / 2 - (baseRect.top + baseRect.height / 2);
          const scale = Math.max(
            0.08,
            Math.min(ringRect.width / baseRect.width, ringRect.height / baseRect.height)
          );
          const cardAnim = cardEl.animate(
            [
              {
                transform: currentTransform,
                opacity: Number.isFinite(currentOpacity) ? currentOpacity : 1,
                borderRadius: currentRadius,
              },
              {
                transform: `translate3d(${dx}px, ${dy}px, 0) scale(${scale})`,
                opacity: 0.15,
                borderRadius: '50%',
              },
            ],
            { duration: 230, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'forwards' }
          );
          activeFlipAnims.push(cardAnim);

          for (const el of getChromeEls()) {
            if (typeof el.animate !== 'function') continue;
            activeFlipAnims.push(
              el.animate([{ opacity: 1 }, { opacity: 0 }], {
                duration: 150,
                easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
                fill: 'forwards',
              })
            );
          }

          closeTimer = window.setTimeout(finalizeClose, 260);
          void cardAnim.finished.then(finalizeClose, finalizeClose);
          return;
        }
      }
    }

    finalizeClose();
  }

  function applyTarget(target: AdjacentStoryTarget): void {
    state.circleId = target.circleId;
    state.index = target.index;
    state.sheetOpen = false;
    renderCurrent('replace');
  }

  function animateDesktopHighlightFlip(
    target: AdjacentStoryTarget,
    delta: -1 | 1,
    sourcePreviewEl?: HTMLElement | null
  ): void {
    cancelFlipAnims();
    if (prefersReducedMotion() || !cardEl || typeof cardEl.animate !== 'function') {
      applyTarget(target);
      return;
    }
    const cardBefore = cardEl.getBoundingClientRect();
    const fallbackSource = (
      delta > 0 ? previewsNextEl : previewsPrevEl
    )?.querySelector<HTMLElement>('.stories-preview-card[data-distance="1"]');
    const sourceBefore = (sourcePreviewEl || fallbackSource)?.getBoundingClientRect() || null;

    applyTarget(target);

    const cardAfter = cardEl.getBoundingClientRect();
    const cardCenterAfter = cardAfter.left + cardAfter.width / 2;
    const dx = sourceBefore
      ? (sourceBefore.left + sourceBefore.width / 2 - cardCenterAfter) * 0.55
      : delta * 120;

    activeFlipAnims.push(
      cardEl.animate(
        [
          { transform: `translate3d(${dx}px, 0, 0) scale(0.76)`, opacity: 0.55 },
          { transform: 'translate3d(0, 0, 0) scale(1)', opacity: 1 },
        ],
        { duration: 280, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      )
    );

    const outgoingEl = (delta > 0 ? previewsPrevEl : previewsNextEl)?.querySelector<HTMLElement>(
      '.stories-preview-card[data-distance="1"]'
    );
    if (outgoingEl && typeof outgoingEl.animate === 'function') {
      const outAfter = outgoingEl.getBoundingClientRect();
      const outDx =
        (cardBefore.left + cardBefore.width / 2 - (outAfter.left + outAfter.width / 2)) * 0.55;
      activeFlipAnims.push(
        outgoingEl.animate(
          [
            { transform: `translate3d(${outDx}px, 0, 0) scale(1.55)`, opacity: 0.7 },
            { transform: 'translate3d(0, 0, 0) scale(1)', opacity: 1 },
          ],
          { duration: 280, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        )
      );
    }

    dialog.querySelectorAll<HTMLElement>('.stories-preview-card').forEach((preview) => {
      if (preview === outgoingEl || typeof preview.animate !== 'function') return;
      const isOuter = preview.dataset.distance === '2';
      const startScale = isOuter ? 0.84 : 0.96;
      const endScale = isOuter ? 0.9 : 1;
      const startOpacity = isOuter ? 0.35 : 0.6;
      const endOpacity = isOuter ? 0.72 : 1;
      activeFlipAnims.push(
        preview.animate(
          [
            {
              transform: `translate3d(${delta * 36}px, 0, 0) scale(${startScale})`,
              opacity: startOpacity,
            },
            { transform: `translate3d(0, 0, 0) scale(${endScale})`, opacity: endOpacity },
          ],
          { duration: 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        )
      );
    });
  }

  function animateToTarget(target: AdjacentStoryTarget, delta: -1 | 1): void {
    finishPendingSlide();
    if (prefersReducedMotion() || !trackWrapEl || !stageEl) {
      applyTarget(target);
      return;
    }
    const circles = getResolvedCircles();
    populatePeekSlide(delta > 0 ? peekNextEls : peekPrevEls, target, circles);

    const width = stageEl.clientWidth || window.innerWidth || 360;
    const onTransitionEnd = (e: TransitionEvent) => {
      if (e.target === trackWrapEl) {
        finishPendingSlide();
      }
    };
    const timer = window.setTimeout(finishPendingSlide, isCubeMode() ? 330 : 260);
    pendingSlide = { target, onTransitionEnd, timer };
    trackWrapEl.addEventListener('transitionend', onTransitionEnd);
    trackWrapEl.classList.add('is-animating');
    setTrackOffset(delta > 0 ? -width : width, width);
  }

  function stepItem(delta: -1 | 1): void {
    finishPendingSlide();
    const target = getAdjacentStoryTarget(getResolvedCircles(), state.circleId, state.index, delta);
    if (!target) {
      resetTrackPosition();
      return;
    }
    if (target.circleId === state.circleId) {
      applyTarget(target);
    } else if (isDesktopMode()) {
      animateDesktopHighlightFlip(target, delta);
    } else {
      animateToTarget(target, delta);
    }
  }

  function stepHighlight(delta: -1 | 1, sourcePreviewEl?: HTMLElement | null): void {
    const target = getAdjacentCircleTarget(getResolvedCircles(), state.circleId, delta);
    if (!target) {
      if (trackWrapEl) {
        trackWrapEl.classList.add('is-animating');
        setTrackOffset(0, stageEl?.clientWidth || window.innerWidth || 360);
      }
      return;
    }
    if (isDesktopMode()) {
      animateDesktopHighlightFlip(target, delta, sourcePreviewEl);
    } else {
      animateToTarget(target, delta);
    }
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
    const { keys } = toggleBookmarkKey(itemKey);
    savedSet.clear();
    keys.forEach((k) => savedSet.add(k));
    updateStripState();
    updateSaveButton(itemKey);
    const nextCircles = getResolvedCircles();
    syncPeekSlides(nextCircles);
    renderSidePreviews(nextCircles);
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
  closeMobileBtn?.addEventListener('click', () => closeViewer(false));
  helpOverlayEl?.addEventListener('click', () => closeHelpOverlay());
  prevBtn?.addEventListener('click', () => {
    markHelpSeen();
    stepItem(-1);
  });
  nextBtn?.addEventListener('click', () => {
    markHelpSeen();
    stepItem(1);
  });
  saveBtn?.addEventListener('click', () => {
    markHelpSeen();
    toggleSaveCurrent();
  });
  shareBtn?.addEventListener('click', () => {
    markHelpSeen();
    void shareCurrent();
  });
  captionEl?.addEventListener('click', (e) => {
    if (isDesktopMode() || isHelpOpen) return;
    if ((e.target as Element | null)?.closest('a')) return;
    if (window.getSelection()?.toString()) return;
    if (Date.now() < suppressClickUntil) return;
    markHelpSeen();
    if (!state.sheetOpen) {
      setSheetOpen(true);
    } else if (e.target === readMoreBtn || !(e.target as Element | null)?.closest('button')) {
      setSheetOpen(false);
    }
  });

  centerPlayBtn?.addEventListener('click', () => {
    markHelpSeen();
    toggleManualPause();
  });

  muteBtn?.addEventListener('click', () => {
    markHelpSeen();
    toggleMute();
  });

  centerMuteBtn?.addEventListener('click', () => {
    markHelpSeen();
    toggleMute();
  });

  stageEl?.addEventListener('contextmenu', (e) => e.preventDefault());

  stageEl?.addEventListener('click', (e) => {
    if (isHelpOpen || Date.now() < suppressClickUntil) return;
    const target = e.target as Element | null;
    if (
      target?.closest(
        'button, a, [data-stories-overlay-actions], [data-stories-stage-controls], [data-stories-center-controls], [data-stories-progress], [data-stories-panel], [data-stories-help]'
      )
    ) {
      return;
    }
    if (!isDesktopMode() && state.sheetOpen) {
      setSheetOpen(false);
      return;
    }
    const rect = stageEl.getBoundingClientRect();
    const relX = rect.width > 0 ? (e.clientX - rect.left) / rect.width : 0.5;
    if (relX < 0.25) {
      markHelpSeen();
      stepItem(-1);
    } else if (relX > 0.75) {
      markHelpSeen();
      stepItem(1);
    } else {
      markHelpSeen();
      toggleManualPause();
    }
  });

  videoEl?.addEventListener('play', syncPlaybackControls);
  videoEl?.addEventListener('pause', syncPlaybackControls);
  videoEl?.addEventListener('ended', () => {
    syncPlaybackControls();
    if (!shouldAutoAdvancePause()) {
      const next = getAdjacentStoryTarget(getResolvedCircles(), state.circleId, state.index, 1);
      if (next) {
        stepItem(1);
      } else {
        activeProgressSeg?.style.setProperty('--story-progress', '1');
      }
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      autoLastTick = performance.now();
    }
  });

  window.addEventListener('resize', () => {
    syncPanelMount();
    if (dialog.open && !isDragging && !pendingSlide) {
      resetTrackPosition();
    }
  });

  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    if (isHelpOpen) {
      closeHelpOverlay();
      return;
    }
    closeViewer(false);
  });

  dialog.addEventListener('click', (e) => {
    if (e.target === dialog || e.target === topbarEl || e.target === shellEl) {
      closeViewer(false);
    }
  });

  dialog.addEventListener('keydown', (e) => {
    if (!dialog.open) return;
    if (isHelpOpen) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        closeHelpOverlay();
      }
      return;
    }
    const activeTag = (document.activeElement?.tagName || '').toLowerCase();
    const onInteractive = activeTag === 'button' || activeTag === 'a' || activeTag === 'input';

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      markHelpSeen();
      stepItem(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      markHelpSeen();
      stepItem(-1);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      markHelpSeen();
      stepCircle(1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      markHelpSeen();
      stepCircle(-1);
    } else if ((e.key === 'm' || e.key === 'M') && videoEl && !videoEl.hidden) {
      e.preventDefault();
      markHelpSeen();
      toggleMute();
    } else if (e.key === 'b' || e.key === 'B') {
      e.preventDefault();
      markHelpSeen();
      toggleSaveCurrent();
    } else if (e.key === ' ' && !onInteractive && videoEl && !videoEl.hidden) {
      e.preventDefault();
      markHelpSeen();
      toggleManualPause();
    }
  });

  if (cardEl) {
    let activePointerId: number | null = null;
    let startX = 0;
    let startY = 0;
    let startTime = 0;
    let dragDx = 0;
    let dragDy = 0;
    let axis: 'x' | 'y' | null = null;
    let startedInPanel = false;

    cardEl.addEventListener('pointerdown', (e) => {
      if (isHelpOpen) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const target = e.target as Element | null;
      if (
        target?.closest(
          'a, [data-stories-overlay-actions], [data-stories-stage-controls], [data-stories-center-controls], [data-stories-progress], [data-stories-help]'
        )
      ) {
        return;
      }
      if (pendingSlide) {
        finishPendingSlide();
      }
      activePointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      startTime = performance.now();
      dragDx = 0;
      dragDy = 0;
      axis = null;
      startedInPanel = Boolean(target?.closest('[data-stories-panel]'));
      if (startedInPanel && isDesktopMode()) {
        activePointerId = null;
        return;
      }

      if (!startedInPanel && stageEl && stageEl.contains(target)) {
        clearHoldTimer();
        holdTimer = window.setTimeout(() => {
          holdTimer = null;
          startHoldPause();
        }, HOLD_DELAY_MS);
      }
    });

    cardEl.addEventListener('pointermove', (e) => {
      if (activePointerId !== e.pointerId) return;
      dragDx = e.clientX - startX;
      dragDy = e.clientY - startY;

      if (!axis) {
        if (Math.hypot(dragDx, dragDy) < 8) return;
        clearHoldTimer();
        if (isHoldPaused) return;
        const candidateAxis: 'x' | 'y' = Math.abs(dragDx) >= Math.abs(dragDy) ? 'x' : 'y';
        if (candidateAxis === 'x' && isDesktopMode()) {
          activePointerId = null;
          suppressClickUntil = Date.now() + 200;
          return;
        }
        axis = candidateAxis;
        if (axis === 'x') {
          isDragging = true;
          try {
            cardEl.setPointerCapture(e.pointerId);
          } catch {
            // Ignore capture failures on synthetic pointers
          }
          trackWrapEl?.classList.remove('is-animating');
        } else if (axis === 'y' && !state.sheetOpen && dragDy > 0) {
          isDragging = true;
          cardEl.classList.remove('is-y-animating');
        }
      }

      if (axis === 'x' && trackWrapEl) {
        cardEl.dataset.dragging = 'true';
        const dir: -1 | 1 = dragDx < 0 ? 1 : -1;
        const hasNeighborCircle = Boolean(
          getAdjacentCircleTarget(getResolvedCircles(), state.circleId, dir)
        );
        const offset = hasNeighborCircle ? dragDx : dragDx * 0.28;
        setTrackOffset(offset, stageEl?.clientWidth || window.innerWidth || 360);
      } else if (axis === 'y' && !state.sheetOpen && dragDy > 14) {
        const effectiveDy = dragDy - 14;
        const scale = Math.max(0.95, 1 - effectiveDy / 2800);
        cardEl.style.transform = `translate3d(0, ${effectiveDy}px, 0) scale(${scale})`;
        cardEl.style.opacity = String(Math.max(0.45, 1 - effectiveDy / 420));
        if (!isDesktopMode()) {
          cardEl.style.borderRadius = `${Math.min(16, effectiveDy / 10)}px`;
        }
      }
    });

    cardEl.addEventListener(
      'touchmove',
      (e) => {
        if (axis === 'x') {
          e.preventDefault();
        } else if (
          axis === 'y' &&
          (!state.sheetOpen || !startedInPanel || (panelEl && panelEl.scrollTop <= 0 && dragDy > 0))
        ) {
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
      const fromPanel = startedInPanel;
      activePointerId = null;
      axis = null;
      isDragging = false;
      clearHoldTimer();

      if (isHoldPaused) {
        endHoldPause();
        return;
      }

      if (lockedAxis === 'x') {
        cardEl.dataset.dragging = 'false';
        suppressClickUntil = Date.now() + 350;
        const width = stageEl?.clientWidth || window.innerWidth || 360;
        const threshold = Math.min(width * 0.2, 72);
        const velocity = dx / dt;
        const dir: -1 | 1 = dx < 0 ? 1 : -1;
        const hasNeighborCircle = Boolean(
          getAdjacentCircleTarget(getResolvedCircles(), state.circleId, dir)
        );
        const shouldAdvance =
          !cancelled &&
          hasNeighborCircle &&
          (Math.abs(dx) >= threshold || (Math.abs(velocity) > 0.4 && Math.abs(dx) > 18));

        if (shouldAdvance) {
          markHelpSeen();
          stepHighlight(dir);
        } else if (trackWrapEl) {
          trackWrapEl.classList.add('is-animating');
          setTrackOffset(0, width);
        }
        return;
      }

      if (lockedAxis === 'y') {
        const velocityY = dy / dt;
        if (!cancelled) {
          if (!isDesktopMode()) {
            if (state.sheetOpen && fromPanel && panelEl && panelEl.scrollTop > 0) {
              return;
            }
            if (dy <= -55 || (velocityY < -0.5 && dy <= -35)) {
              if (!state.sheetOpen) {
                suppressClickUntil = Date.now() + 350;
                markHelpSeen();
                setSheetOpen(true);
                return;
              }
            }
            if (state.sheetOpen && (dy >= 55 || (velocityY > 0.5 && dy >= 35))) {
              suppressClickUntil = Date.now() + 350;
              setSheetOpen(false);
              return;
            }
          }

          const closeThreshold = Math.max(
            120,
            (cardEl.clientHeight || window.innerHeight || 700) * 0.18
          );
          if (!state.sheetOpen && (dy >= closeThreshold || (velocityY > 0.65 && dy >= 85))) {
            suppressClickUntil = Date.now() + 350;
            markHelpSeen();
            closeViewer(false);
            return;
          }
        }
        if (!state.sheetOpen && dy > 0) {
          cardEl.classList.add('is-y-animating');
          cardEl.style.transform = '';
          cardEl.style.opacity = '';
          cardEl.style.borderRadius = '';
        }
      }
    };

    cardEl.addEventListener('pointerup', (e) => endDrag(e, false));
    cardEl.addEventListener('pointercancel', (e) => endDrag(e, true));
  }

  function syncSavedFromStore(): void {
    savedSet.clear();
    readBookmarkKeys().forEach((k) => savedSet.add(k));
    updateStripState();
    if (dialog.open) {
      const circles = getResolvedCircles();
      syncPeekSlides(circles);
      renderSidePreviews(circles);
      const circle = circles.find((c) => c.id === state.circleId);
      const itemKey = circle?.itemKeys[state.index];
      if (itemKey) updateSaveButton(itemKey);
    }
  }

  window.addEventListener(BOOKMARKS_CHANGE_EVENT, syncSavedFromStore);
  window.addEventListener('storage', (e) => {
    if (e.key === BOOKMARKS_STORAGE_KEY) syncSavedFromStore();
  });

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
