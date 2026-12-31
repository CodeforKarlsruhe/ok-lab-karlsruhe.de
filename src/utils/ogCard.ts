import fs from 'node:fs';
import path from 'node:path';
import satori, { type Font } from 'satori';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';
import { parseDateSafe, formatEventTime } from './events';

export const OG_CARD_WIDTH = 1200;
export const OG_CARD_HEIGHT = 630;
const PREVIEW_WIDTH = 960;
const PREVIEW_HEIGHT = 296;
const IMG_WIDTH = PREVIEW_WIDTH - 8;
const IMG_HEIGHT = PREVIEW_HEIGHT - 4;

export interface OgCardInput {
  title: string;
  subtitle?: string;
  badge: string;
  metaPill?: string;
  tags?: string[];
  image?: string | null;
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
  const png = await sharp(LOGO_PATH).resize(34, 38, { fit: 'contain' }).png().toBuffer();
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

/** Replaces characters missing from Inter latin/latin-ext woff2 (e.g. CO₂ → CO2). */
export function normalizeOgText(text: string | null | undefined): string {
  return String(text || '').replace(/[₀-₉]/g, (ch) => SUBSCRIPT_DIGITS[ch] ?? ch);
}

/** Normalizes whitespace and truncates cleanly at a word boundary when possible. */
export function truncateText(text: string | null | undefined, maxChars: number): string {
  const clean = normalizeOgText(text).replace(/\s+/g, ' ').trim();
  if (clean.length <= maxChars) return clean;
  const slice = clean.slice(0, Math.max(1, maxChars - 1));
  const lastSpace = slice.lastIndexOf(' ');
  const trimmed = lastSpace > maxChars * 0.6 ? slice.slice(0, lastSpace) : slice;
  return `${trimmed.replace(/[,;:.!?–—-]+$/, '').trim()}…`;
}

/** Chooses a balanced title font size so 1–2 lines stay centered cleanly. */
export function pickTitleFontSize(title: string): number {
  const len = String(title || '').trim().length;
  if (len <= 30) return 48;
  if (len <= 54) return 40;
  return 34;
}

/** Formats event date, optional time, and optional location into a single pill string. */
export function formatEventOgMeta(event: {
  dates?: Array<string | Date> | null;
  startTime?: string | null;
  endTime?: string | null;
  location?: string | null;
}): string {
  const parts: string[] = [];
  const rawDates = Array.isArray(event.dates) ? event.dates.filter(Boolean) : [];
  if (rawDates.length > 0) {
    const firstDate = rawDates[0];
    const lastDate = rawDates[rawDates.length - 1];
    const firstIso =
      firstDate instanceof Date
        ? firstDate.toISOString().slice(0, 10)
        : String(firstDate).slice(0, 10);
    const lastIso =
      lastDate instanceof Date
        ? lastDate.toISOString().slice(0, 10)
        : String(lastDate).slice(0, 10);
    const fmt = (iso: string) =>
      parseDateSafe(iso).toLocaleDateString('de-DE', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    parts.push(
      rawDates.length > 1 && lastIso !== firstIso
        ? `${fmt(firstIso)} – ${fmt(lastIso)}`
        : fmt(firstIso)
    );
  }
  const timeStr = formatEventTime(event.startTime ?? undefined, event.endTime ?? undefined);
  if (timeStr) parts.push(timeStr);
  const loc = String(event.location || '').trim();
  if (loc) parts.push(truncateText(loc, 32));
  return parts.join(' · ');
}

/** Loads and top-crops a local public/ image into a JPEG data URI for Satori. */
export async function loadPreviewImageDataUri(
  imagePath: string | null | undefined
): Promise<string | null> {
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
    const buf = await sharp(absPath)
      .resize(IMG_WIDTH, IMG_HEIGHT, { fit: 'cover', position: 'top' })
      .jpeg({ quality: 84, mozjpeg: true })
      .toBuffer();
    return `data:image/jpeg;base64,${buf.toString('base64')}`;
  } catch {
    return null;
  }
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

/**
 * Builds the Satori VNode tree for a 1200×630 OK Lab Karlsruhe OpenGraph card
 * (centered pills + centered title + optional teaser + rounded-top bottom preview).
 */
export function buildOgCardVNode(
  card: OgCardInput,
  imageDataUri?: string | null,
  logoDataUri?: string | null
): SatoriVNode {
  const title = truncateText(card.title, 78);
  const titleSize = pickTitleFontSize(title);
  const subtitle = card.subtitle ? truncateText(card.subtitle, 142) : '';
  const metaPill = card.metaPill ? truncateText(card.metaPill, 64) : '';
  const tags = (card.tags || [])
    .map((t) => String(t).trim())
    .filter(Boolean)
    .slice(0, 5);

  const pills: SatoriVNode[] = [
    el(
      'div',
      {
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '7px 16px',
        borderRadius: 999,
        backgroundColor: '#f3ece4',
        border: '1px solid #e7ddd1',
        fontSize: 18,
        fontWeight: 600,
        color: '#3f3a34',
      },
      [
        logoDataUri
          ? el('img', { width: 20, height: 22, borderRadius: 2 }, undefined, { src: logoDataUri })
          : el('div', {
              width: 10,
              height: 10,
              borderRadius: 999,
              backgroundColor: '#e8581c',
            }),
        'ok-lab-karlsruhe.de',
      ]
    ),
    el(
      'div',
      {
        display: 'flex',
        alignItems: 'center',
        padding: '7px 16px',
        borderRadius: 999,
        backgroundColor: '#fdece4',
        border: '1px solid #f7c7b2',
        fontSize: 18,
        fontWeight: 600,
        color: '#c2410c',
      },
      truncateText(card.badge, 32)
    ),
  ];

  if (metaPill) {
    pills.push(
      el(
        'div',
        {
          display: 'flex',
          alignItems: 'center',
          padding: '7px 16px',
          borderRadius: 999,
          backgroundColor: '#ffffff',
          border: '1px solid #e7ddd1',
          fontSize: 18,
          fontWeight: 600,
          color: '#3f3a34',
        },
        metaPill
      )
    );
  }

  const bottomFrame = imageDataUri
    ? el(
        'div',
        {
          display: 'flex',
          width: PREVIEW_WIDTH,
          height: PREVIEW_HEIGHT,
          padding: '4px 4px 0 4px',
          borderTopLeftRadius: 22,
          borderTopRightRadius: 22,
          overflow: 'hidden',
          backgroundColor: '#ffffff',
          boxShadow: '0 18px 40px rgba(26, 26, 26, 0.14)',
        },
        [
          el(
            'img',
            {
              width: IMG_WIDTH,
              height: IMG_HEIGHT,
              borderTopLeftRadius: 18,
              borderTopRightRadius: 18,
              objectFit: 'cover',
              objectPosition: 'top center',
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
          gap: 20,
          width: PREVIEW_WIDTH,
          height: PREVIEW_HEIGHT,
          padding: '28px 48px',
          borderTopLeftRadius: 22,
          borderTopRightRadius: 22,
          borderTop: '4px solid #ffffff',
          borderLeft: '4px solid #ffffff',
          borderRight: '4px solid #ffffff',
          backgroundColor: '#f5efe8',
          boxShadow: '0 18px 40px rgba(26, 26, 26, 0.10)',
        },
        [
          logoDataUri
            ? el('img', { width: 52, height: 60 }, undefined, { src: logoDataUri })
            : el('div', {
                width: 44,
                height: 44,
                borderRadius: 12,
                backgroundColor: '#e8581c',
              }),
          tags.length > 0
            ? el(
                'div',
                {
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                  gap: 12,
                },
                tags.map((tag) =>
                  el(
                    'div',
                    {
                      display: 'flex',
                      padding: '8px 18px',
                      borderRadius: 999,
                      backgroundColor: '#ffffff',
                      border: '1px solid #e7ddd1',
                      fontSize: 20,
                      fontWeight: 600,
                      color: '#3f3a34',
                    },
                    tag
                  )
                )
              )
            : el(
                'div',
                {
                  display: 'flex',
                  fontSize: 22,
                  fontWeight: 600,
                  color: '#57534e',
                },
                'Offene Daten · Civic Tech · Karlsruhe'
              ),
        ]
      );

  return el(
    'div',
    {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'space-between',
      width: OG_CARD_WIDTH,
      height: OG_CARD_HEIGHT,
      backgroundColor: '#fdfaf7',
      backgroundImage:
        'radial-gradient(circle at 12% 100%, rgba(232, 88, 28, 0.12), transparent 42%), radial-gradient(circle at 88% 100%, rgba(232, 88, 28, 0.08), transparent 40%)',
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
      }),
      el(
        'div',
        {
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          width: 1060,
          flex: 1,
          padding: '22px 24px 18px',
          gap: 16,
          textAlign: 'center',
        },
        [
          el(
            'div',
            {
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 10,
            },
            pills
          ),
          el(
            'div',
            {
              display: 'flex',
              justifyContent: 'center',
              textAlign: 'center',
              fontSize: titleSize,
              fontWeight: 700,
              lineHeight: 1.12,
              letterSpacing: '-0.02em',
              color: '#1a1a1a',
              maxWidth: 1000,
            },
            title
          ),
          ...(subtitle
            ? [
                el(
                  'div',
                  {
                    display: 'flex',
                    justifyContent: 'center',
                    textAlign: 'center',
                    fontSize: 22,
                    fontWeight: 400,
                    lineHeight: 1.35,
                    color: '#57534e',
                    maxWidth: 940,
                  },
                  subtitle
                ),
              ]
            : []),
        ]
      ),
      bottomFrame,
    ]
  );
}

/** Renders an OpenGraph card directly into a 1200×630 PNG buffer. */
export async function renderOgCardPng(card: OgCardInput): Promise<Buffer> {
  const [imageDataUri, logoDataUri] = await Promise.all([
    loadPreviewImageDataUri(card.image),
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
  return Buffer.from(resvg.render().asPng());
}
