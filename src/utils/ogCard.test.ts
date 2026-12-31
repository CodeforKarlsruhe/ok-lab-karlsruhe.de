import { describe, it, expect } from 'vitest';
import {
  OG_CARD_HEIGHT,
  OG_CARD_WIDTH,
  buildOgCardVNode,
  formatEventOgMeta,
  normalizeOgText,
  pickTitleFontSize,
  renderOgCardPng,
  truncateText,
} from './ogCard';

describe('ogCard utilities', () => {
  it('truncates long text cleanly on word boundaries', () => {
    expect(truncateText('Kurzer Titel', 40)).toBe('Kurzer Titel');
    const long =
      'Dies ist ein sehr langer Titel über offene Daten in der Stadt Karlsruhe und Region';
    const out = truncateText(long, 42);
    expect(out.length).toBeLessThanOrEqual(42);
    expect(out.endsWith('…')).toBe(true);
    expect(normalizeOgText('CO₂ runter – H₂O')).toBe('CO2 runter – H2O');
    expect(truncateText('CO₂ runter', 40)).toBe('CO2 runter');
  });

  it('scales title font size based on length', () => {
    expect(pickTitleFontSize('RIS-KI')).toBe(48);
    expect(pickTitleFontSize('Digitale Souveränität und freie EU-Alternativen')).toBe(40);
    expect(
      pickTitleFontSize(
        'Ein besonders ausführlicher Titel für ein umfangreiches Civic-Tech-Projekt in Karlsruhe'
      )
    ).toBe(34);
  });

  it('formats event date range, time, and location', () => {
    const single = formatEventOgMeta({
      dates: ['2027-01-13'],
      startTime: '19:00',
      endTime: '21:00',
      location: 'Impact Hub Karlsruhe',
    });
    expect(single).toContain('13. Jan. 2027');
    expect(single).toContain('19:00');
    expect(single).toContain('Impact Hub Karlsruhe');

    const multi = formatEventOgMeta({
      dates: ['2026-11-13', '2026-11-15'],
      location: 'Karlsruhe',
    });
    expect(multi).toContain('13. Nov. 2026 – 15. Nov. 2026');
  });

  it('builds a valid fallback VNode when no image is provided', () => {
    const vnode = buildOgCardVNode({
      title: 'Test Datensatz',
      badge: 'Datensatz',
      tags: ['CSV', 'GeoJSON'],
    });
    expect(vnode.type).toBe('div');
    expect(vnode.props.style).toMatchObject({ width: OG_CARD_WIDTH, height: OG_CARD_HEIGHT });
  });

  it('renders a 1200×630 PNG buffer without an input image', async () => {
    const png = await renderOgCardPng({
      title: 'CO₂ runter – Klima-Dashboard',
      subtitle: 'Persönlichen Fußabdruck berechnen und mit Stadtteilen vergleichen.',
      badge: 'Projekt · Aktiv',
      metaPill: 'Umwelt & Klima',
      tags: ['Klima', 'Dashboard'],
    });
    // PNG magic header
    expect(png.subarray(0, 8)).toEqual(
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
    );
    // IHDR width & height (big-endian uint32 at offsets 16 and 20)
    expect(png.readUInt32BE(16)).toBe(OG_CARD_WIDTH);
    expect(png.readUInt32BE(20)).toBe(OG_CARD_HEIGHT);
  });
});
