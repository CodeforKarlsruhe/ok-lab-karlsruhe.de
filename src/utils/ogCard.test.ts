import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import {
  OG_CARD_HEIGHT,
  OG_CARD_WIDTH,
  buildEventOgSchedule,
  buildOgCardVNode,
  computeOgCardCacheKey,
  fitTextToLines,
  formatShortLocation,
  normalizeOgText,
  pickTitleFontSize,
  renderOgCardPng,
  selectFittingTags,
  shouldSkipOgImages,
  truncateText,
} from './ogCard';

describe('ogCard utilities', () => {
  it('normalizes subscripts and strips emojis cleanly', () => {
    expect(normalizeOgText('CO₂ runter – H₂O')).toBe('CO2 runter – H2O');
    expect(normalizeOgText('🌍 Unsere Mission: Offene Daten')).toBe('Unsere Mission: Offene Daten');
    expect(normalizeOgText('🌬️ Offene Daten selbst erzeugen!')).toBe(
      'Offene Daten selbst erzeugen!'
    );
  });

  it('truncates long text cleanly on word boundaries', () => {
    expect(truncateText('Kurzer Titel', 40)).toBe('Kurzer Titel');
    const long =
      'Dies ist ein sehr langer Titel über offene Daten in der Stadt Karlsruhe und Region';
    const out = truncateText(long, 42);
    expect(out.length).toBeLessThanOrEqual(42);
    expect(out.endsWith('…')).toBe(true);
    expect(truncateText('CO₂ runter', 40)).toBe('CO2 runter');
  });

  it('scales title font size based on length and longest compound segment', () => {
    expect(pickTitleFontSize('RIS-KI')).toBe(50);
    expect(pickTitleFontSize('Unsere Projekte')).toBe(50);
    expect(pickTitleFontSize('Digitale Souveränität und freie EU-Alternativen')).toBe(38);
    expect(pickTitleFontSize('Ratsinformationssystem Karlsruhe')).toBe(38);
    expect(
      pickTitleFontSize(
        'Karlsruhe - Die Stadt vom Karl. Doch wer wurde sonst noch namentlich verewigt?'
      )
    ).toBe(34);
  });

  it('fits text into line budgets without clipping mid-word', () => {
    const short = fitTextToLines('Kurzer Teaser über offene Daten.', 576, 23, 3, false);
    expect(short.text).toBe('Kurzer Teaser über offene Daten.');
    expect(short.lines).toBe(1);

    const long = fitTextToLines(
      'Ein sehr ausführlicher Beschreibungstext über kommunale Geodaten, offene Verwaltungsportale, ehrenamtliche Bürgerprojekte und gemeinsame Hackdays in Karlsruhe sowie der gesamten Technologieregion.',
      576,
      23,
      2,
      false
    );
    expect(long.lines).toBe(2);
    expect(long.text.endsWith('…')).toBe(true);
  });

  it('shortens verbose street addresses to venue and city', () => {
    expect(
      formatShortLocation('Entropia e.V., Gewerbehof Steinstraße 23, 76133 Karlsruhe', 38)
    ).toBe('Entropia e.V., Karlsruhe');
    expect(
      formatShortLocation('House of Living Labs, FZI, Haid-und-Neu-Straße 5a, 76131 Karlsruhe', 38)
    ).toBe('House of Living Labs, FZI, Karlsruhe');
    expect(formatShortLocation('Impact Hub Karlsruhe', 38)).toBe('Impact Hub Karlsruhe');
  });

  it('deduplicates and fits tags onto a single footer line', () => {
    const out = selectFittingTags(
      [
        'Open Data',
        'open data',
        'Civic Tech',
        'Ratsinformationssystem',
        'Transparenz',
        'Community',
        'Karlsruhe',
      ],
      400,
      18
    );
    expect(out[0]).toBe('Open Data');
    expect(out.filter((t) => t.toLowerCase() === 'open data')).toHaveLength(1);
    expect(out.length).toBeGreaterThan(0);
    expect(out.length).toBeLessThan(7);
  });

  it('builds schedule cards without duplicated dates/times or "Nächster:" on recurring events', () => {
    // Recurring event stored in descending order (like okl-hackt.md)
    const recurring = buildEventOgSchedule({
      dates: ['2027-03-16', '2027-02-16', '2027-01-19', '2026-12-15', '2026-11-17'],
      isRegularMeeting: true,
      rhythm: 'Jeden 3. Dienstag im Monat ab 19:00 Uhr',
      location: 'Entropia e.V., Gewerbehof Steinstraße 23, 76133 Karlsruhe',
    });
    expect(recurring?.isRecurring).toBe(true);
    expect(recurring?.monthLabel).toBeUndefined();
    expect(recurring?.dayLabel).toBeUndefined();
    expect(recurring?.primaryLine).toBe('Jeden 3. Dienstag im Monat');
    expect(recurring?.primaryLine).not.toContain('Nächster');
    expect(recurring?.locationLine).toBe('Entropia e.V., Karlsruhe');

    // Multi-day same month (like odd27.md)
    const odd27 = buildEventOgSchedule({
      dates: ['2027-03-06', '2027-03-07'],
      location: 'House of Living Labs, FZI, Haid-und-Neu-Straße 5a, 76131 Karlsruhe',
    });
    expect(odd27?.isRecurring).toBe(false);
    expect(odd27?.monthLabel).toBe('MÄR 27');
    expect(odd27?.dayLabel).toBe('6–7');
    expect(odd27?.primaryLine).toBe('Samstag – Sonntag');
    expect(odd27?.primaryLine).not.toContain('März');

    // Cross-month multi-day run
    const crossMonth = buildEventOgSchedule({
      dates: ['2027-04-30', '2027-05-01', '2027-05-02'],
      location: 'Karlsruhe',
    });
    expect(crossMonth?.monthLabel).toBe('APR/MAI');
    expect(crossMonth?.dayLabel).toBe('30–2');
    expect(crossMonth?.primaryLine).toContain('2027');

    // Single-day event
    const singlePast = buildEventOgSchedule({
      dates: ['2026-10-17'],
      location: 'ZKM Useum',
    });
    expect(singlePast?.isRecurring).toBe(false);
    expect(singlePast?.monthLabel).toBe('OKT 26');
    expect(singlePast?.dayLabel).toBe('17');
    expect(singlePast?.primaryLine).toBe('Samstag');
  });

  it('builds a valid fallback VNode when no image or badge is provided', () => {
    const vnode = buildOgCardVNode({
      title: 'Test Datensatz',
      publisherLabel: 'Herausgeber',
      publisherLine: 'Stadt Karlsruhe',
      formats: ['CSV', 'GEOJSON'],
      tags: ['Open Data', 'Mobilität'],
    });
    expect(vnode.type).toBe('div');
    expect(vnode.props.style).toMatchObject({ width: OG_CARD_WIDTH, height: OG_CARD_HEIGHT });
  });

  it('renders valid 1200×630 PNG buffers for fallback dataset and recurring event cards', async () => {
    const fallbackPng = await renderOgCardPng(
      {
        title: 'CO₂ runter – Klima-Dashboard',
        subtitle: 'Persönlichen Fußabdruck berechnen und mit Stadtteilen vergleichen.',
        badge: 'Datensatz',
        publisherLabel: 'Herausgeber',
        publisherLine: 'Stadt Karlsruhe',
        formats: ['CSV', 'GEOJSON'],
        tags: ['Klima', 'Dashboard'],
      },
      { cacheDir: null }
    );
    expect(fallbackPng.subarray(0, 8)).toEqual(
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
    );
    expect(fallbackPng.readUInt32BE(16)).toBe(OG_CARD_WIDTH);
    expect(fallbackPng.readUInt32BE(20)).toBe(OG_CARD_HEIGHT);

    const eventPng = await renderOgCardPng(
      {
        title: 'OK Lab HACKT@Entropia',
        subtitle: 'Offener Community-Coding-Workshop in den Räumen von Entropia.',
        badge: 'Workshop',
        eventSchedule: {
          isRecurring: true,
          primaryLine: 'Jeden 3. Dienstag im Monat',
          locationLine: 'Entropia e.V., Karlsruhe',
        },
        tags: ['Anmeldung offen', 'Community', 'Coding'],
      },
      { cacheDir: null }
    );
    expect(eventPng.subarray(0, 8)).toEqual(
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
    );
    expect(eventPng.readUInt32BE(16)).toBe(OG_CARD_WIDTH);
    expect(eventPng.readUInt32BE(20)).toBe(OG_CARD_HEIGHT);
  });

  it('renders plain footerText without pill and leaves footer blank when footerText is empty', () => {
    const withAuthor = buildOgCardVNode({
      title: 'Neposoft Ratssuche',
      badge: 'Empfehlung · Politik',
      footerText: 'Wolfgang Radke',
      tags: ['ShouldBeIgnored'],
    });
    const withAuthorStr = JSON.stringify(withAuthor);
    expect(withAuthorStr).toContain('Wolfgang Radke');
    expect(withAuthorStr).not.toContain('ShouldBeIgnored');
    expect(withAuthorStr).not.toContain('Civic Tech & Open Data · Karlsruhe');

    const withoutAuthor = buildOgCardVNode({
      title: 'Strabfahrt',
      badge: 'Empfehlung · Urban Data',
      footerText: '',
      tags: ['ShouldBeIgnored'],
    });
    const withoutAuthorStr = JSON.stringify(withoutAuthor);
    expect(withoutAuthorStr).not.toContain('ShouldBeIgnored');
    expect(withoutAuthorStr).not.toContain('Civic Tech & Open Data · Karlsruhe');
    expect(withoutAuthorStr).toContain('ok-lab-karlsruhe.de');
  });

  it('omits duplicate tags in the fallback logo frame and hides badge when it duplicates the title', () => {
    const vnode = buildOgCardVNode({
      title: 'Suche',
      badge: 'suche',
      tags: ['Projekte', 'Termine', 'Daten', 'Blog'],
    });
    const str = JSON.stringify(vnode);
    // Each tag appears only once (in the footer, not repeated inside the right fallback frame).
    expect(str.match(/"Projekte"/g)).toHaveLength(1);
    expect(str.match(/"Termine"/g)).toHaveLength(1);
    // Title appears once; duplicate badge pill matching title is suppressed.
    expect(str.match(/"children":"Suche"/gi)).toHaveLength(1);
    expect(str).not.toContain('"children":"suche"');
  });

  it('detects SKIP_OG_IMAGES env flags correctly', () => {
    expect(shouldSkipOgImages({ SKIP_OG_IMAGES: '1' })).toBe(true);
    expect(shouldSkipOgImages({ SKIP_OG_IMAGES: 'true' })).toBe(true);
    expect(shouldSkipOgImages({ SKIP_OG_IMAGES: '0' })).toBe(false);
    expect(shouldSkipOgImages({})).toBe(false);
  });

  it('computes deterministic cache keys that invalidate on metadata or image changes', () => {
    const base = { title: 'RIS-KI', badge: 'Projekt · Politik' };
    const k1 = computeOgCardCacheKey(base, {
      imageBuffer: Buffer.from('img-a'),
      rendererFingerprint: 'fp-1',
    });
    const k2 = computeOgCardCacheKey(base, {
      imageBuffer: Buffer.from('img-a'),
      rendererFingerprint: 'fp-1',
    });
    const kTitle = computeOgCardCacheKey(
      { ...base, title: 'RIS-KI v2' },
      { imageBuffer: Buffer.from('img-a'), rendererFingerprint: 'fp-1' }
    );
    const kImg = computeOgCardCacheKey(base, {
      imageBuffer: Buffer.from('img-b'),
      rendererFingerprint: 'fp-1',
    });
    const kRenderer = computeOgCardCacheKey(base, {
      imageBuffer: Buffer.from('img-a'),
      rendererFingerprint: 'fp-2',
    });
    expect(k1).toBe(k2);
    expect(k1).not.toBe(kTitle);
    expect(k1).not.toBe(kImg);
    expect(k1).not.toBe(kRenderer);
  });

  it('reuses cached PNG bytes from cacheDir without regenerating', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'og-cache-test-'));
    try {
      const card = { title: 'Cache Test', badge: 'Übersicht' };
      const first = await renderOgCardPng(card, { cacheDir: tmpDir });
      const files = fs.readdirSync(tmpDir);
      expect(files).toHaveLength(1);
      const cachedPath = path.join(tmpDir, files[0]);
      const mtimeFirst = fs.statSync(cachedPath).mtimeMs;

      const second = await renderOgCardPng(card, { cacheDir: tmpDir });
      expect(second.equals(first)).toBe(true);
      expect(fs.statSync(cachedPath).mtimeMs).toBe(mtimeFirst);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
