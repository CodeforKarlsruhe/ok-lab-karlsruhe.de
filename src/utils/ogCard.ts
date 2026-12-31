import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import satori, { type Font } from 'satori';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';
import { groupConsecutiveDateStrings, parseDateSafe } from './events';

export const OG_CARD_WIDTH = 1200;
export const OG_CARD_HEIGHT = 630;
export const DEFAULT_OG_CACHE_DIR = path.join(process.cwd(), '.cache', 'og-cards');
const OG_CACHE_SCHEMA_VERSION = 'v1';

/** Returns true when OG social card generation should be skipped (e.g. branch CI / pre-push). */
export function shouldSkipOgImages(env: Record<string, string | undefined> = process.env): boolean {
  return env.SKIP_OG_IMAGES === '1' || env.SKIP_OG_IMAGES === 'true';
}

const OUTER_PAD_X = 48;
const OUTER_PAD_TOP = 32;
const OUTER_PAD_BOTTOM = 28;
const CONTENT_WIDTH = OG_CARD_WIDTH - OUTER_PAD_X * 2; // 1104
const IMAGE_FRAME_WIDTH = 492;
const IMAGE_FRAME_HEIGHT = 320;
const IMAGE_FRAME_PAD = 6;
const IMG_WIDTH = IMAGE_FRAME_WIDTH - IMAGE_FRAME_PAD * 2; // 480
const IMG_HEIGHT = IMAGE_FRAME_HEIGHT - IMAGE_FRAME_PAD * 2; // 308
const COL_GAP = 36;
const LEFT_COL_WIDTH = CONTENT_WIDTH - IMAGE_FRAME_WIDTH - COL_GAP; // 576
const MAIN_HEIGHT = 416;
const FOOTER_TAGS_MAX_WIDTH = 740;

export interface OgEventSchedule {
  isRecurring: boolean;
  monthLabel?: string;
  dayLabel?: string;
  primaryLine: string;
  locationLine?: string;
}

export interface OgCardInput {
  title: string;
  subtitle?: string;
  badge?: string;
  /** Optional prominent short line (e.g. "45 Einträge" on list pages or "14. Nov. 2026" on blog posts). */
  highlightMeta?: string;
  /** Controls whether highlightMeta renders with a calendar icon ('date') or stat styling ('stat'). */
  highlightMetaKind?: 'date' | 'stat';
  /** Rich calendar-leaf or recurring schedule card for event detail pages. */
  eventSchedule?: OgEventSchedule;
  /** Publisher or provider line for datasets and portals (shown above format chips for datasets). */
  publisherLine?: string;
  /** Optional short label prefix for publisherLine (e.g. "Herausgeber" or "Anbieter"). */
  publisherLabel?: string;
  /** Prominent data format chips for dataset detail pages (e.g. ["CSV", "GEOJSON"]). */
  formats?: string[];
  /** Tags for the guaranteed single-line footer bar (ignored when footerText is defined). */
  tags?: string[];
  /** Plain text shown on the left side of the footer without a pill (empty string keeps it blank). */
  footerText?: string;
  image?: string | null;
  /** 'attention' for photos (events/blog/home/about), 'top' for screenshots (projects/datasets/portals). */
  imageCrop?: 'attention' | 'top';
}

interface SatoriVNode {
  type: string;
  props: Record<string, unknown>;
}

const FONT_DIR = path.join(process.cwd(), 'node_modules', '@fontsource', 'inter', 'files');
const LOGO_PATH = path.join(process.cwd(), 'public', 'assets', 'images', 'okl.svg');

let cachedFonts: Font[] | null = null;
let cachedLogoDataUri: string | null = null;

function loadFonts(): Font[] {
  if (cachedFonts) return cachedFonts;
  const load = (file: string) => fs.readFileSync(path.join(FONT_DIR, file));
  cachedFonts = [
    { name: 'Inter', data: load('inter-latin-400-normal.woff2'), weight: 400, style: 'normal' },
    { name: 'Inter', data: load('inter-latin-600-normal.woff2'), weight: 600, style: 'normal' },
    { name: 'Inter', data: load('inter-latin-700-normal.woff2'), weight: 700, style: 'normal' },
    { name: 'Inter', data: load('inter-latin-ext-400-normal.woff2'), weight: 400, style: 'normal' },
    { name: 'Inter', data: load('inter-latin-ext-600-normal.woff2'), weight: 600, style: 'normal' },
    { name: 'Inter', data: load('inter-latin-ext-700-normal.woff2'), weight: 700, style: 'normal' },
  ];
  return cachedFonts;
}

async function loadLogoDataUri(): Promise<string | null> {
  if (cachedLogoDataUri) return cachedLogoDataUri;
  if (!fs.existsSync(LOGO_PATH)) return null;
  // Render at high resolution so both 42×48 header and 176×202 fallback logos stay crisp.
  const png = await sharp(LOGO_PATH).resize(360, 414, { fit: 'contain' }).png().toBuffer();
  cachedLogoDataUri = `data:image/png;base64,${png.toString('base64')}`;
  return cachedLogoDataUri;
}

const SUBSCRIPT_DIGITS: Record<string, string> = {
  '₀': '0',
  '₁': '1',
  '₂': '2',
  '₃': '3',
  '₄': '4',
  '₅': '5',
  '₆': '6',
  '₇': '7',
  '₈': '8',
  '₉': '9',
};

/** Replaces characters missing from Inter latin/latin-ext woff2 (e.g. CO₂ → CO2) and strips emojis to avoid tofu boxes. */
export function normalizeOgText(text: string | null | undefined): string {
  return String(text || '')
    .replace(/[₀-₉]/g, (ch) => SUBSCRIPT_DIGITS[ch] ?? ch)
    .replace(/\p{Extended_Pictographic}/gu, '')
    .replace(/[\uFE0F\u200D]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Normalizes whitespace and truncates cleanly at a word boundary when possible. */
export function truncateText(text: string | null | undefined, maxChars: number): string {
  const clean = normalizeOgText(text);
  if (clean.length <= maxChars) return clean;
  const slice = clean.slice(0, Math.max(1, maxChars - 1));
  const lastSpace = slice.lastIndexOf(' ');
  const trimmed = lastSpace > maxChars * 0.6 ? slice.slice(0, lastSpace) : slice;
  return `${trimmed.replace(/[,;:.!?–—-]+$/, '').trim()}…`;
}

/** Chooses a title font size for the 576px column considering both total length and longest unbroken word segment. */
export function pickTitleFontSize(title: string): number {
  const clean = normalizeOgText(title);
  const len = clean.length;
  const segments = clean.split(/[\s-]+/).filter(Boolean);
  const longestSegment = segments.length > 0 ? Math.max(...segments.map((w) => w.length)) : 0;
  if (len <= 24 && longestSegment <= 15) return 50;
  if (len <= 44 && longestSegment <= 19) return 44;
  if (len <= 68 && longestSegment <= 23) return 38;
  return 34;
}

/**
 * Estimates word wrapping inside a fixed pixel width and trims cleanly at word boundaries
 * when text would exceed maxLines, returning both the fitted text and line count.
 */
export function fitTextToLines(
  text: string | null | undefined,
  maxWidthPx: number,
  fontSize: number,
  maxLines: number,
  bold = false
): { text: string; lines: number } {
  const clean = normalizeOgText(text);
  if (!clean || maxLines <= 0) return { text: '', lines: 0 };

  const charWidth = fontSize * (bold ? 0.54 : 0.46);
  const maxCharsPerLine = Math.max(8, Math.floor(maxWidthPx / charWidth));
  const words = clean.split(' ');
  const wrapped: string[] = [];
  let current = '';

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    if (!current) {
      current = word;
      continue;
    }

    if (current.length + 1 + word.length <= maxCharsPerLine) {
      current = `${current} ${word}`;
    } else {
      wrapped.push(current);
      current = word;
      if (wrapped.length === maxLines) {
        const kept = wrapped[maxLines - 1].replace(/[,;:.!?–—-]+$/, '').trim();
        const candidate = `${kept}…`;
        if (candidate.length <= maxCharsPerLine) {
          wrapped[maxLines - 1] = candidate;
        } else {
          const lastSpace = kept.lastIndexOf(' ');
          const shortened =
            lastSpace > maxCharsPerLine * 0.4
              ? kept.slice(0, lastSpace)
              : kept.slice(0, maxCharsPerLine - 1);
          wrapped[maxLines - 1] = `${shortened.replace(/[,;:.!?–—-]+$/, '').trim()}…`;
        }
        return { text: wrapped.join(' '), lines: maxLines };
      }
    }
  }

  if (current) {
    wrapped.push(current);
  }

  if (wrapped.length > maxLines) {
    const keptLines = wrapped.slice(0, maxLines);
    const last = keptLines[maxLines - 1].replace(/[,;:.!?–—-]+$/, '').trim();
    const lastSpace = last.lastIndexOf(' ');
    const shortened =
      last.length + 1 <= maxCharsPerLine
        ? last
        : lastSpace > maxCharsPerLine * 0.4
          ? last.slice(0, lastSpace)
          : last.slice(0, maxCharsPerLine - 1);
    keptLines[maxLines - 1] = `${shortened.replace(/[,;:.!?–—-]+$/, '').trim()}…`;
    return { text: keptLines.join(' '), lines: maxLines };
  }

  return { text: wrapped.join(' '), lines: wrapped.length };
}

/** Shortens verbose street addresses to recognizable venue + optional city labels. */
export function formatShortLocation(location: string | null | undefined, maxChars = 42): string {
  const clean = normalizeOgText(location);
  if (!clean) return '';
  if (clean.length <= maxChars) return clean;

  const parts = clean
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);
  let result = parts[0] || clean;

  const isStreetLike = (segment: string) =>
    /\d/.test(segment) || /^(gewerbehof|straße|str\.|platz|allee|weg|am\s)/i.test(segment);

  if (parts.length > 1 && !isStreetLike(parts[1])) {
    const withSecond = `${result}, ${parts[1]}`;
    if (withSecond.length <= maxChars) {
      result = withSecond;
    }
  }

  if (
    /karlsruhe/i.test(clean) &&
    !/karlsruhe/i.test(result) &&
    `${result}, Karlsruhe`.length <= maxChars
  ) {
    result = `${result}, Karlsruhe`;
  }

  return result.length <= maxChars ? result : truncateText(result, maxChars);
}

/** Deduplicates tags/contributors and selects as many chips as fit on a single footer line. */
export function selectFittingTags(
  tags: string[] | null | undefined,
  maxWidthPx = FOOTER_TAGS_MAX_WIDTH,
  fontSize = 18,
  maxChipChars = 32
): string[] {
  if (!Array.isArray(tags) || tags.length === 0) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  const gap = 10;
  let usedWidth = 0;

  for (const raw of tags) {
    const normalized = truncateText(raw, maxChipChars);
    if (!normalized) continue;
    const key = normalized.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    const chipWidth = Math.ceil(normalized.length * fontSize * 0.54) + 34;
    const needed = result.length > 0 ? gap + chipWidth : chipWidth;
    if (usedWidth + needed > maxWidthPx) continue;
    usedWidth += needed;
    result.push(normalized);
  }

  return result;
}

function toIsoDate(value: string | Date): string {
  return value instanceof Date ? value.toISOString().slice(0, 10) : String(value).slice(0, 10);
}

function formatMonthShortUpper(date: Date): string {
  return date.toLocaleDateString('de-DE', { month: 'short' }).replace(/\.$/, '').toUpperCase();
}

function formatWeekdayLong(date: Date): string {
  return date.toLocaleDateString('de-DE', { weekday: 'long' });
}

function formatWeekdayShort(date: Date): string {
  const wd = date.toLocaleDateString('de-DE', { weekday: 'short' });
  return wd.endsWith('.') ? wd : `${wd}.`;
}

/**
 * Builds structured schedule fields for the event card without repeating the calendar-leaf date or clock time.
 * Recurring meetings show only their rhythm (never a build-time "Nächster:" date).
 */
export function buildEventOgSchedule(event: {
  dates?: Array<string | Date> | null;
  isRegularMeeting?: boolean | null;
  rhythm?: string | null;
  location?: string | null;
}): OgEventSchedule | undefined {
  const locationLine = formatShortLocation(event.location, 42) || undefined;

  if (event.isRegularMeeting) {
    const cleanedRhythm = normalizeOgText(event.rhythm)
      .replace(/\s*(?:ab|um)\s+\d{1,2}:\d{2}\s*(?:Uhr)?$/i, '')
      .trim();
    return {
      isRecurring: true,
      primaryLine: cleanedRhythm ? truncateText(cleanedRhythm, 42) : 'Regelmäßiges Treffen',
      ...(locationLine ? { locationLine } : {}),
    };
  }

  const rawDates = Array.isArray(event.dates) ? event.dates.filter(Boolean) : [];
  const isoDates = [
    ...new Set(rawDates.map(toIsoDate).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))),
  ].sort();
  if (isoDates.length === 0) return undefined;

  const runs = groupConsecutiveDateStrings(isoDates);
  if (runs.length === 0) return undefined;

  const activeRun = runs[0];
  const firstIso = activeRun[0];
  const lastIso = activeRun[activeRun.length - 1];
  const firstDate = parseDateSafe(firstIso);
  const lastDate = parseDateSafe(lastIso);
  const isMultiDay = activeRun.length > 1 && lastIso !== firstIso;

  const firstMonthUpper = formatMonthShortUpper(firstDate);
  const lastMonthUpper = formatMonthShortUpper(lastDate);
  const yearShort = String(firstDate.getFullYear()).slice(-2);
  const sameMonth =
    firstDate.getFullYear() === lastDate.getFullYear() &&
    firstDate.getMonth() === lastDate.getMonth();

  let monthLabel: string;
  let dayLabel: string;
  let primaryLine: string;

  if (!isMultiDay) {
    monthLabel = `${firstMonthUpper} ${yearShort}`;
    dayLabel = String(firstDate.getDate());
    primaryLine = formatWeekdayLong(firstDate);
  } else if (sameMonth) {
    monthLabel = `${firstMonthUpper} ${yearShort}`;
    dayLabel = `${firstDate.getDate()}–${lastDate.getDate()}`;
    primaryLine = `${formatWeekdayLong(firstDate)} – ${formatWeekdayLong(lastDate)}`;
  } else {
    monthLabel = `${firstMonthUpper}/${lastMonthUpper}`;
    dayLabel = `${firstDate.getDate()}–${lastDate.getDate()}`;
    primaryLine = `${formatWeekdayShort(firstDate)}–${formatWeekdayShort(lastDate)} · ${lastDate.getFullYear()}`;
  }

  return {
    isRecurring: false,
    monthLabel,
    dayLabel,
    primaryLine,
    ...(locationLine ? { locationLine } : {}),
  };
}

let cachedRendererFingerprint: string | null = null;

function getRendererFingerprint(): string {
  if (cachedRendererFingerprint) return cachedRendererFingerprint;
  const hash = createHash('sha256');
  hash.update(OG_CACHE_SCHEMA_VERSION);
  for (const rel of ['src/utils/ogCard.ts', 'public/assets/images/okl.svg']) {
    const abs = path.join(process.cwd(), rel);
    if (fs.existsSync(abs)) {
      hash.update(rel);
      hash.update(fs.readFileSync(abs));
    }
  }
  cachedRendererFingerprint = hash.digest('hex');
  return cachedRendererFingerprint;
}

function resolveLocalPublicImageBuffer(imagePath: string | null | undefined): Buffer | null {
  if (!imagePath || typeof imagePath !== 'string') return null;
  const trimmed = imagePath.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.startsWith('/og/')) {
    return null;
  }
  const publicRoot = path.resolve(process.cwd(), 'public');
  const absPath = path.resolve(publicRoot, trimmed.replace(/^\/+/, ''));
  if (!absPath.startsWith(publicRoot + path.sep) || !fs.existsSync(absPath)) {
    return null;
  }
  try {
    return fs.readFileSync(absPath);
  } catch {
    return null;
  }
}

/** Computes a deterministic SHA-256 cache key for an OG card from renderer version, metadata, and source image bytes. */
export function computeOgCardCacheKey(
  card: OgCardInput,
  options: { imageBuffer?: Buffer | null; rendererFingerprint?: string } = {}
): string {
  const hash = createHash('sha256');
  hash.update(options.rendererFingerprint ?? getRendererFingerprint());
  hash.update('\0');
  hash.update(JSON.stringify(card));
  hash.update('\0');
  if (options.imageBuffer) {
    hash.update(options.imageBuffer);
  }
  return hash.digest('hex').slice(0, 32);
}

async function loadPreviewImageFromBuffer(
  sourceBuffer: Buffer | null,
  crop: 'attention' | 'top' = 'top'
): Promise<string | null> {
  if (!sourceBuffer) return null;
  try {
    const meta = await sharp(sourceBuffer).metadata();
    const ratio = meta.width && meta.height ? meta.width / meta.height : 1.5;
    // Screenshots and very wide graphics/banners (ratio > 1.75) keep all edges intact with contain.
    const useContain = crop === 'top' || ratio > 1.75;
    const buf = useContain
      ? await sharp(sourceBuffer)
          .resize(IMG_WIDTH, IMG_HEIGHT, {
            fit: 'contain',
            background: { r: 255, g: 255, b: 255, alpha: 1 },
          })
          .jpeg({ quality: 86, mozjpeg: true })
          .toBuffer()
      : await sharp(sourceBuffer)
          .resize(IMG_WIDTH, IMG_HEIGHT, { fit: 'cover', position: 'attention' })
          .jpeg({ quality: 86, mozjpeg: true })
          .toBuffer();
    return `data:image/jpeg;base64,${buf.toString('base64')}`;
  } catch {
    return null;
  }
}

/** Loads and fits a local public/ image into a 480×308 JPEG data URI for Satori without clipping text on screenshots or wide banners. */
export async function loadPreviewImageDataUri(
  imagePath: string | null | undefined,
  crop: 'attention' | 'top' = 'top'
): Promise<string | null> {
  return loadPreviewImageFromBuffer(resolveLocalPublicImageBuffer(imagePath), crop);
}

function el(
  type: string,
  style: Record<string, string | number>,
  children?: unknown,
  extraProps: Record<string, unknown> = {}
): SatoriVNode {
  return {
    type,
    props: {
      style,
      ...extraProps,
      ...(children !== undefined ? { children } : {}),
    },
  };
}

function pinIcon(color: string): SatoriVNode {
  return {
    type: 'svg',
    props: {
      width: 18,
      height: 18,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: color,
      strokeWidth: 2.2,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      style: { flexShrink: 0 },
      children: [
        { type: 'path', props: { d: 'M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11Z' } },
        { type: 'circle', props: { cx: 12, cy: 10, r: 2.5 } },
      ],
    },
  };
}

function repeatIcon(color: string): SatoriVNode {
  return {
    type: 'svg',
    props: {
      width: 30,
      height: 30,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: color,
      strokeWidth: 2.2,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      children: [
        { type: 'path', props: { d: 'm17 2 4 4-4 4' } },
        { type: 'path', props: { d: 'M3 11v-1a4 4 0 0 1 4-4h14' } },
        { type: 'path', props: { d: 'm7 22-4-4 4-4' } },
        { type: 'path', props: { d: 'M21 13v1a4 4 0 0 1-4 4H3' } },
      ],
    },
  };
}

function buildingIcon(color: string): SatoriVNode {
  return {
    type: 'svg',
    props: {
      width: 18,
      height: 18,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: color,
      strokeWidth: 2.1,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      style: { flexShrink: 0, marginTop: 3 },
      children: [
        { type: 'rect', props: { x: 4, y: 2, width: 16, height: 20, rx: 2 } },
        { type: 'path', props: { d: 'M9 22v-4h6v4' } },
        {
          type: 'path',
          props: { d: 'M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M8 10h.01M16 10h.01' },
        },
      ],
    },
  };
}

function calendarIcon(color: string): SatoriVNode {
  return {
    type: 'svg',
    props: {
      width: 18,
      height: 18,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: color,
      strokeWidth: 2.2,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      style: { flexShrink: 0 },
      children: [
        { type: 'rect', props: { x: 3, y: 5, width: 18, height: 16, rx: 3 } },
        { type: 'path', props: { d: 'M8 3v4M16 3v4M3 10h18' } },
      ],
    },
  };
}

function buildEventScheduleBlock(schedule: OgEventSchedule): SatoriVNode {
  const dayLabel = schedule.dayLabel || '';
  const dayFontSize = dayLabel.length <= 2 ? 34 : 26;
  const infoRows: SatoriVNode[] = [
    el(
      'div',
      {
        display: 'flex',
        fontSize: 21,
        fontWeight: 700,
        lineHeight: 1.25,
        color: '#1a1a1a',
      },
      schedule.primaryLine
    ),
  ];

  if (schedule.locationLine) {
    infoRows.push(
      el(
        'div',
        {
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          fontSize: 19,
          fontWeight: 400,
          lineHeight: 1.25,
          color: '#57534e',
        },
        [pinIcon('#78716c'), el('div', { display: 'flex' }, schedule.locationLine)]
      )
    );
  }

  const leftLeaf = schedule.isRecurring
    ? el(
        'div',
        {
          display: 'flex',
          flexDirection: 'column',
          width: 86,
          height: 86,
          flexShrink: 0,
          borderRadius: 14,
          overflow: 'hidden',
          border: '1.5px solid #f0cfc0',
          backgroundColor: '#fdfaf7',
        },
        [
          el(
            'div',
            {
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: 26,
              backgroundColor: '#e8581c',
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: '0.06em',
              color: '#ffffff',
            },
            'TURNUS'
          ),
          el(
            'div',
            {
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flex: 1,
            },
            repeatIcon('#c2410c')
          ),
        ]
      )
    : el(
        'div',
        {
          display: 'flex',
          flexDirection: 'column',
          width: 86,
          minHeight: 86,
          flexShrink: 0,
          borderRadius: 14,
          overflow: 'hidden',
          border: '1.5px solid #f0cfc0',
          backgroundColor: '#fdfaf7',
        },
        [
          el(
            'div',
            {
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: 26,
              backgroundColor: '#e8581c',
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: '0.06em',
              color: '#ffffff',
            },
            schedule.monthLabel || ''
          ),
          el(
            'div',
            {
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flex: 1,
              fontSize: dayFontSize,
              fontWeight: 700,
              letterSpacing: '-0.02em',
              color: '#1a1a1a',
            },
            dayLabel
          ),
        ]
      );

  return el(
    'div',
    {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      // Subtract horizontal padding (20*2) and border (1.5*2) so Satori keeps exact 576px outer width.
      width: LEFT_COL_WIDTH - 43,
      padding: '16px 20px',
      gap: 18,
      borderRadius: 18,
      backgroundColor: '#ffffff',
      border: '1.5px solid #e7ddd1',
      boxShadow: '0 8px 24px rgba(26, 26, 26, 0.06)',
    },
    [
      leftLeaf,
      el(
        'div',
        {
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          gap: 8,
          minWidth: 0,
        },
        infoRows
      ),
    ]
  );
}

/**
 * Builds the Satori VNode tree for a 1200×630 OK Lab Karlsruhe OpenGraph card
 * (header bar + editorial split columns + single-line footer).
 */
export function buildOgCardVNode(
  card: OgCardInput,
  imageDataUri?: string | null,
  logoDataUri?: string | null
): SatoriVNode {
  const cleanTitle = normalizeOgText(card.title);
  const titleSize = pickTitleFontSize(cleanTitle);
  const fittedTitle = fitTextToLines(cleanTitle, LEFT_COL_WIDTH, titleSize, 3, true);

  const badge = truncateText(card.badge, 44);
  const formats = (card.formats || [])
    .map((f) => normalizeOgText(f).toUpperCase())
    .filter(Boolean)
    .slice(0, 4);

  const publisherText = normalizeOgText(card.publisherLine);
  const hasPublisher = Boolean(publisherText);
  const fittedPublisher = hasPublisher
    ? fitTextToLines(
        card.publisherLabel ? `${card.publisherLabel}: ${publisherText}` : publisherText,
        LEFT_COL_WIDTH - 28,
        20,
        2,
        true
      )
    : { text: '', lines: 0 };

  let fittedSubtitle = { text: '', lines: 0 };
  if (card.subtitle) {
    if (card.eventSchedule) {
      const eventSubMaxLines = fittedTitle.lines >= 3 ? 1 : 2;
      fittedSubtitle = fitTextToLines(card.subtitle, LEFT_COL_WIDTH, 21, eventSubMaxLines, false);
    } else {
      const hasExtras = hasPublisher && formats.length > 0;
      const subtitleMaxLines = hasExtras ? 2 : fittedTitle.lines >= 3 ? 3 : 4;
      fittedSubtitle = fitTextToLines(card.subtitle, LEFT_COL_WIDTH, 23, subtitleMaxLines, false);
    }
  }

  const footerTags =
    card.footerText !== undefined
      ? []
      : selectFittingTags(card.tags, FOOTER_TAGS_MAX_WIDTH, 18, 32);

  const leftChildren: SatoriVNode[] = [];

  if (!card.eventSchedule && card.highlightMeta && card.highlightMetaKind === 'date') {
    leftChildren.push(
      el(
        'div',
        {
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          fontSize: 21,
          fontWeight: 600,
          color: '#c2410c',
        },
        [
          calendarIcon('#c2410c'),
          el('div', { display: 'flex' }, normalizeOgText(card.highlightMeta)),
        ]
      )
    );
  }

  leftChildren.push(
    el(
      'div',
      {
        display: 'flex',
        fontSize: titleSize,
        fontWeight: 700,
        lineHeight: 1.12,
        letterSpacing: '-0.025em',
        color: '#1a1a1a',
      },
      fittedTitle.text
    )
  );

  if (card.eventSchedule) {
    if (fittedSubtitle.text) {
      leftChildren.push(
        el(
          'div',
          {
            display: 'flex',
            fontSize: 21,
            fontWeight: 400,
            lineHeight: 1.35,
            color: '#4b4640',
          },
          fittedSubtitle.text
        )
      );
    }
    leftChildren.push(buildEventScheduleBlock(card.eventSchedule));
  } else {
    if (fittedSubtitle.text) {
      leftChildren.push(
        el(
          'div',
          {
            display: 'flex',
            fontSize: 23,
            fontWeight: 400,
            lineHeight: 1.38,
            color: '#4b4640',
          },
          fittedSubtitle.text
        )
      );
    }

    if (hasPublisher && fittedPublisher.text) {
      leftChildren.push(
        el(
          'div',
          {
            display: 'flex',
            alignItems: 'flex-start',
            gap: 10,
            fontSize: 20,
            fontWeight: 600,
            lineHeight: 1.3,
            color: '#3f3a34',
          },
          [buildingIcon('#c2410c'), el('div', { display: 'flex', flex: 1 }, fittedPublisher.text)]
        )
      );
    }

    if (formats.length > 0) {
      leftChildren.push(
        el(
          'div',
          {
            display: 'flex',
            flexWrap: 'wrap',
            gap: 10,
            marginTop: 2,
          },
          formats.map((fmt) =>
            el(
              'div',
              {
                display: 'flex',
                alignItems: 'center',
                padding: '6px 14px',
                borderRadius: 10,
                backgroundColor: '#f3ece4',
                border: '1.5px solid #d6cbbd',
                fontSize: 20,
                fontWeight: 700,
                color: '#1c1917',
              },
              fmt
            )
          )
        )
      );
    }

    if (card.highlightMeta && card.highlightMetaKind === 'stat') {
      leftChildren.push(
        el(
          'div',
          {
            display: 'flex',
            fontSize: 21,
            fontWeight: 700,
            color: '#c2410c',
          },
          normalizeOgText(card.highlightMeta)
        )
      );
    }
  }

  const rightFrame = imageDataUri
    ? el(
        'div',
        {
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          // Content width/height plus padding (6*2) and border (1*2) equals IMAGE_FRAME_WIDTH×HEIGHT.
          width: IMG_WIDTH,
          height: IMG_HEIGHT,
          flexShrink: 0,
          padding: IMAGE_FRAME_PAD,
          borderRadius: 20,
          backgroundColor: '#ffffff',
          border: '1px solid #ece3d8',
          boxShadow: '0 16px 36px rgba(26, 26, 26, 0.12)',
        },
        [
          el(
            'img',
            {
              width: IMG_WIDTH,
              height: IMG_HEIGHT,
              borderRadius: 14,
              objectFit: 'cover',
              objectPosition: card.imageCrop === 'attention' ? 'center center' : 'top center',
            },
            undefined,
            { src: imageDataUri }
          ),
        ]
      )
    : el(
        'div',
        {
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 22,
          // Subtract padding (32*2, 28*2) and border (1.5*2) so outer box matches IMAGE_FRAME_WIDTH×HEIGHT.
          width: IMAGE_FRAME_WIDTH - 67,
          height: IMAGE_FRAME_HEIGHT - 59,
          flexShrink: 0,
          padding: '28px 32px',
          borderRadius: 20,
          backgroundColor: '#f5efe8',
          border: '1.5px solid #e7ddd1',
          boxShadow: '0 12px 28px rgba(26, 26, 26, 0.06)',
        },
        [
          logoDataUri
            ? el('img', { width: 176, height: 202 }, undefined, { src: logoDataUri })
            : el('div', {
                width: 96,
                height: 96,
                borderRadius: 24,
                backgroundColor: '#e8581c',
              }),
        ]
      );

  const headerChildren: SatoriVNode[] = [
    el(
      'div',
      {
        display: 'flex',
        alignItems: 'center',
        gap: 14,
      },
      [
        logoDataUri
          ? el('img', { width: 42, height: 48 }, undefined, { src: logoDataUri })
          : el('div', {
              width: 36,
              height: 36,
              borderRadius: 10,
              backgroundColor: '#e8581c',
            }),
        el(
          'div',
          {
            display: 'flex',
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: '-0.015em',
            color: '#1a1a1a',
          },
          'OK Lab Karlsruhe'
        ),
      ]
    ),
  ];

  const showBadge = Boolean(badge) && badge.toLowerCase() !== cleanTitle.toLowerCase();
  if (showBadge) {
    headerChildren.push(
      el(
        'div',
        {
          display: 'flex',
          alignItems: 'center',
          padding: '8px 18px',
          borderRadius: 999,
          backgroundColor: '#fdece4',
          border: '1.5px solid #f5c2aa',
          fontSize: 20,
          fontWeight: 700,
          color: '#b83c0a',
        },
        badge
      )
    );
  }

  return el(
    'div',
    {
      display: 'flex',
      flexDirection: 'column',
      width: OG_CARD_WIDTH,
      height: OG_CARD_HEIGHT,
      backgroundColor: '#fdfaf7',
      backgroundImage:
        'radial-gradient(circle at 92% 96%, rgba(232, 88, 28, 0.08), transparent 44%), radial-gradient(circle at 8% 4%, rgba(232, 88, 28, 0.05), transparent 36%)',
      fontFamily: 'Inter',
      color: '#1a1a1a',
      position: 'relative',
      overflow: 'hidden',
    },
    [
      el('div', {
        display: 'flex',
        width: OG_CARD_WIDTH,
        height: 8,
        backgroundColor: '#e8581c',
        flexShrink: 0,
      }),
      el(
        'div',
        {
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          padding: `${OUTER_PAD_TOP}px ${OUTER_PAD_X}px ${OUTER_PAD_BOTTOM}px`,
          width: OG_CARD_WIDTH,
        },
        [
          // Row 1: Header
          el(
            'div',
            {
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              width: CONTENT_WIDTH,
              height: 50,
              flexShrink: 0,
            },
            headerChildren
          ),
          // Row 2: Main 2-column split
          el(
            'div',
            {
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              width: CONTENT_WIDTH,
              height: MAIN_HEIGHT,
              marginTop: 20,
              gap: COL_GAP,
              flexShrink: 0,
            },
            [
              el(
                'div',
                {
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  width: LEFT_COL_WIDTH,
                  height: MAIN_HEIGHT,
                  gap: 18,
                },
                leftChildren
              ),
              rightFrame,
            ]
          ),
          // Row 3: Footer
          el(
            'div',
            {
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              width: CONTENT_WIDTH,
              height: 46,
              marginTop: 18,
              paddingTop: 14,
              borderTop: '1px solid #e9e0d5',
              flexShrink: 0,
            },
            [
              card.footerText !== undefined
                ? normalizeOgText(card.footerText)
                  ? el(
                      'div',
                      {
                        display: 'flex',
                        fontSize: 20,
                        fontWeight: 600,
                        color: '#4b4640',
                        maxWidth: FOOTER_TAGS_MAX_WIDTH,
                        overflow: 'hidden',
                      },
                      truncateText(card.footerText, 64)
                    )
                  : el('div', { display: 'flex', width: 1, height: 1 })
                : footerTags.length > 0
                  ? el(
                      'div',
                      {
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        maxWidth: FOOTER_TAGS_MAX_WIDTH,
                        overflow: 'hidden',
                      },
                      footerTags.map((tag) =>
                        el(
                          'div',
                          {
                            display: 'flex',
                            alignItems: 'center',
                            padding: '5px 14px',
                            borderRadius: 999,
                            backgroundColor: '#f3ece4',
                            border: '1px solid #e7ddd1',
                            fontSize: 18,
                            fontWeight: 600,
                            color: '#4b4640',
                          },
                          tag
                        )
                      )
                    )
                  : el(
                      'div',
                      {
                        display: 'flex',
                        fontSize: 18,
                        fontWeight: 400,
                        color: '#78716c',
                      },
                      'Civic Tech & Open Data · Karlsruhe'
                    ),
              el(
                'div',
                {
                  display: 'flex',
                  fontSize: 20,
                  fontWeight: 600,
                  color: '#57534e',
                },
                'ok-lab-karlsruhe.de'
              ),
            ]
          ),
        ]
      ),
    ]
  );
}

/** Renders an OpenGraph card directly into a 1200×630 PNG buffer, using a SHA-256 disk cache by default. */
export async function renderOgCardPng(
  card: OgCardInput,
  options: { cacheDir?: string | null } = {}
): Promise<Buffer> {
  const cacheDir =
    options.cacheDir === undefined
      ? process.env.OG_CACHE === '0'
        ? null
        : DEFAULT_OG_CACHE_DIR
      : options.cacheDir;
  const imageBuffer = resolveLocalPublicImageBuffer(card.image);
  let cacheFile: string | null = null;

  if (cacheDir) {
    const key = computeOgCardCacheKey(card, { imageBuffer });
    cacheFile = path.join(cacheDir, `${key}.png`);
    if (fs.existsSync(cacheFile)) {
      return fs.readFileSync(cacheFile);
    }
  }

  const [imageDataUri, logoDataUri] = await Promise.all([
    loadPreviewImageFromBuffer(imageBuffer, card.imageCrop ?? 'top'),
    loadLogoDataUri(),
  ]);
  const vnode = buildOgCardVNode(card, imageDataUri, logoDataUri);
  // Satori accepts plain ReactNode-compatible element objects at runtime.
  const svg = await satori(vnode as unknown as Parameters<typeof satori>[0], {
    width: OG_CARD_WIDTH,
    height: OG_CARD_HEIGHT,
    fonts: loadFonts(),
  });
  const resvg = new Resvg(svg, { fitTo: { mode: 'width', value: OG_CARD_WIDTH } });
  const png = Buffer.from(resvg.render().asPng());

  if (cacheFile && cacheDir) {
    try {
      fs.mkdirSync(cacheDir, { recursive: true });
      fs.writeFileSync(cacheFile, png);
    } catch {
      // Cache write errors should never fail the build.
    }
  }

  return png;
}
