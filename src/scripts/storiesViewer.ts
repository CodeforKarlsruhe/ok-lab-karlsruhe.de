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

const SAVED_KEY = 'oklab_saved_stories';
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
  const cardEl = dialog.querySelector<HTMLElement>('[data-stories-card]');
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
  const previewsPrevEl = dialog.querySelector<HTMLElement>('[data-stories-previews-prev]');
  const previewsNextEl = dialog.querySelector<HTMLElement>('[data-stories-previews-next]');
  const closeBtn = dialog.querySelector<HTMLButtonElement>('[data-stories-close]');
  const captionEl = dialog.querySelector<HTMLElement>('[data-stories-caption]');
  const readMoreBtn = dialog.querySelector<HTMLButtonElement>('[data-stories-readmore]');
  const panelEl = dialog.querySelector<HTMLElement>('[data-stories-panel]');
  const helpOverlayEl = dialog.querySelector<HTMLElement>('[data-stories-help]');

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

  function shouldAutoAdvancePause(): boolean {
    return (
      !dialog.open ||
      state.sheetOpen ||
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

  function isCubeMode(): boolean {
    return window.innerWidth <= 767 && !prefersReducedMotion();
  }

  function setTrackOffset(dx: number, width: number): void {
    if (!trackWrapEl) return;
    if (isCubeMode()) {
      const w = Math.max(1, width);
      const half = w / 2;
      stageEl?.style.setProperty('--cube-half', `${half}px`);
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
            stepHighlight(direction);
          } else {
            openCircle(entry.circle.id, undefined, 'replace');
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

  function renderTabs(circles: StoriesCirclePayload[]): void {
    if (!tabsEl) return;
    tabsEl.replaceChildren();
    let activeBtn: HTMLButtonElement | null = null;
    for (const c of circles) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'stories-tab-btn';
      btn.textContent = c.label;
      btn.dataset.circleTab = c.id;
      const isActive = c.id === state.circleId;
      btn.setAttribute('aria-pressed', String(isActive));
      if (isActive) activeBtn = btn;
      btn.addEventListener('click', () => {
        markHelpSeen();
        openCircle(c.id, undefined, 'replace');
      });
      tabsEl.appendChild(btn);
    }
    if (activeBtn && typeof activeBtn.scrollIntoView === 'function') {
      activeBtn.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        inline: 'center',
        block: 'nearest',
      });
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

    // Peek slides show adjacent highlights so horizontal swiping reveals the next category.
    const prevCircleTarget = getAdjacentCircleTarget(circles, state.circleId, -1);
    const nextCircleTarget = getAdjacentCircleTarget(circles, state.circleId, 1);
    populatePeekSlide(backdropPrevEl, imgPrevEl, prevCircleTarget);
    populatePeekSlide(backdropNextEl, imgNextEl, nextCircleTarget);
    renderSidePreviews(circles);
    resetTrackPosition();

    const prevItemTarget = getAdjacentStoryTarget(circles, state.circleId, state.index, -1);
    const nextItemTarget = getAdjacentStoryTarget(circles, state.circleId, state.index, 1);
    if (prevBtn) prevBtn.disabled = !prevItemTarget;
    if (nextBtn) nextBtn.disabled = !nextItemTarget;

    startAutoLoop(true);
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

    const wasClosed = !dialog.open;
    if (wasClosed) {
      resetCardVerticalOffset();
      dialog.showModal();
      document.documentElement.classList.add('stories-modal-open');
    }
    renderCurrent(urlMode);
    if (wasClosed) {
      scheduleHelpIfFirstTime();
    }
  }

  function closeViewer(fromPopState = false): void {
    clearHelpIdleTimer();
    clearHoldTimer();
    stopAutoLoop();
    finishPendingSlide();
    resetTrackPosition();
    resetCardVerticalOffset();
    isHelpOpen = false;
    isHoldPaused = false;
    isDragging = false;
    if (helpOverlayEl) helpOverlayEl.hidden = true;
    if (cardEl) cardEl.dataset.holdPaused = 'false';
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

  function animateToTarget(target: AdjacentStoryTarget, delta: -1 | 1): void {
    finishPendingSlide();
    if (prefersReducedMotion() || !trackWrapEl || !stageEl) {
      applyTarget(target);
      return;
    }
    if (delta > 0) {
      populatePeekSlide(backdropNextEl, imgNextEl, target);
    } else {
      populatePeekSlide(backdropPrevEl, imgPrevEl, target);
    }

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
    } else {
      animateToTarget(target, delta);
    }
  }

  function stepHighlight(delta: -1 | 1): void {
    const target = getAdjacentCircleTarget(getResolvedCircles(), state.circleId, delta);
    if (!target) {
      if (trackWrapEl) {
        trackWrapEl.classList.add('is-animating');
        setTrackOffset(0, stageEl?.clientWidth || window.innerWidth || 360);
      }
      return;
    }
    animateToTarget(target, delta);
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
    const updatedCircles = getResolvedCircles();
    renderTabs(updatedCircles);
    renderSidePreviews(updatedCircles);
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
    if (isHelpOpen) return;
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

  playBtn?.addEventListener('click', () => {
    if (!videoEl || videoEl.hidden) return;
    markHelpSeen();
    if (videoEl.paused || videoEl.ended) {
      isManualPaused = false;
      void videoEl.play().catch(() => {});
    } else {
      isManualPaused = true;
      videoEl.pause();
    }
    updateVideoControlLabels();
  });

  muteBtn?.addEventListener('click', () => {
    markHelpSeen();
    toggleMute();
  });

  stageEl?.addEventListener('contextmenu', (e) => e.preventDefault());

  stageEl?.addEventListener('click', (e) => {
    if (isHelpOpen || Date.now() < suppressClickUntil) return;
    const target = e.target as Element | null;
    if (
      target?.closest(
        'button, a, [data-stories-overlay-actions], [data-stories-video-controls], [data-stories-progress], [data-stories-help]'
      )
    ) {
      return;
    }
    if (state.sheetOpen) {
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
    } else if (videoEl && !videoEl.hidden) {
      markHelpSeen();
      toggleMute();
    }
  });

  videoEl?.addEventListener('play', updateVideoControlLabels);
  videoEl?.addEventListener('pause', updateVideoControlLabels);
  videoEl?.addEventListener('ended', () => {
    updateVideoControlLabels();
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
    if (e.target === dialog) {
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
      playBtn?.click();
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
          'button, a, [data-stories-overlay-actions], [data-stories-video-controls], [data-stories-progress], [data-stories-help]'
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
        axis = Math.abs(dragDx) >= Math.abs(dragDy) ? 'x' : 'y';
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
      } else if (axis === 'y' && !state.sheetOpen && dragDy > 0) {
        cardEl.style.transform = `translate3d(0, ${dragDy}px, 0)`;
        cardEl.style.opacity = String(Math.max(0.45, 1 - dragDy / 420));
      }
    });

    cardEl.addEventListener(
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
          if (state.sheetOpen && fromPanel && panelEl && panelEl.scrollTop > 0) {
            return;
          }
          if (dy <= -45 && !state.sheetOpen) {
            suppressClickUntil = Date.now() + 350;
            markHelpSeen();
            setSheetOpen(true);
            return;
          }
          if (dy >= 45 && state.sheetOpen) {
            suppressClickUntil = Date.now() + 350;
            setSheetOpen(false);
            return;
          }
          if (!state.sheetOpen && (dy >= 80 || (velocityY > 0.45 && dy > 35))) {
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
        }
      }
    };

    cardEl.addEventListener('pointerup', (e) => endDrag(e, false));
    cardEl.addEventListener('pointercancel', (e) => endDrag(e, true));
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
