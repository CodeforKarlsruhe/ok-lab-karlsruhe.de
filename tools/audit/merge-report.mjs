import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const CATEGORIES = [
  'Potentieller Platzhalter / Halluzination',
  'Inhaltlicher Fehler / Veraltet',
  'Inhalt ergänzt',
  'Inhalt ausgetauscht',
  'Inhalt entfernt / Fehlt',
  'Person hinzugefügt / geändert',
  'Organisation hinzugefügt / geändert',
  'Projekt verknüpft / geändert',
  'Struktur- & Entitätsänderung',
  'Link- / Bild- / Referenzfehler',
];

export const SEVERITIES = ['critical', 'high', 'medium', 'low', 'info'];

const COLLECTION_ENTITY_MAP = {
  projects: 'project',
  events: 'event',
  'event-series': 'event-series',
  blog: 'blog',
  persons: 'person',
  organizations: 'organization',
  datasets: 'dataset',
  portale: 'portal',
  'data-formats': 'data-format',
  pages: 'page',
  settings: 'footer',
  protocols: 'protocol',
  tools: 'tool',
  icons: 'structure',
};

function normPath(p) {
  if (typeof p !== 'string') return '';
  return p.trim().replace(/\\/g, '/').replace(/^\.\//, '');
}

function normUrl(u) {
  if (typeof u !== 'string') return '';
  return u.trim().replace(/\/+$/, '');
}

function readJsonIfExists(filePath) {
  if (!fs.existsSync(filePath)) return null;
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function loadAutoFixMap(raw) {
  const map = new Map();
  if (!raw) return map;
  const list = Array.isArray(raw)
    ? raw
    : Array.isArray(raw.fixes)
      ? raw.fixes
      : Array.isArray(raw.applied)
        ? raw.applied
        : Array.isArray(raw.items)
          ? raw.items
          : null;

  const toRecord = (entry) => ({
    applied: entry.applied !== false,
    file: entry.file ? normPath(entry.file) : null,
    field: entry.field || null,
    description: entry.description || entry.note || '',
    beforeValue: entry.beforeValue ?? entry.before ?? null,
    afterValue: entry.afterValue ?? entry.after ?? null,
    commit: entry.commit || null,
  });

  if (list) {
    for (const entry of list) {
      const id = entry?.id || entry?.itemId;
      if (!id) continue;
      map.set(id, toRecord(entry));
    }
    return map;
  }

  if (typeof raw === 'object') {
    for (const [id, entry] of Object.entries(raw)) {
      if (!entry || typeof entry !== 'object') continue;
      map.set(id, toRecord(entry));
    }
  }
  return map;
}

function inferEntityFromFile(filePath) {
  const normalized = normPath(filePath);
  const parts = normalized.split('/');
  const col = parts[0] === 'src' && parts[1] === 'content' ? parts[2] : '';
  const entityType = COLLECTION_ENTITY_MAP[col] || 'structure';
  const base = path.basename(normalized).replace(/\.(md|json)$/i, '') || 'unbekannt';
  return { entityType, entitySlug: base };
}

function itemMentionsUrl(item, targetNormUrl) {
  const candidates = [
    item.summary,
    item.context,
    item.oldVersion,
    item.newVersion,
    item.autoFixProposal,
    item.applySpec?.oldValue,
    item.applySpec?.newValue,
    ...(Array.isArray(item.sources) ? item.sources.map((s) => s?.url) : []),
  ];
  for (const c of candidates) {
    if (typeof c === 'string' && c.includes(targetNormUrl)) return true;
  }
  return false;
}

function increment(obj, key) {
  const k = key || 'unknown';
  obj[k] = (obj[k] || 0) + 1;
}

export function mergeReport(options = {}) {
  const rootDir = options.rootDir || process.cwd();
  const partsDir = options.partsDir || path.join(rootDir, 'tools/audit/parts');
  const outPath = options.outPath || path.join(rootDir, 'tools/audit/audit-report.json');

  const manifest = readJsonIfExists(path.join(partsDir, 'manifest.json'));
  if (!manifest) {
    throw new Error(`manifest.json nicht gefunden unter ${path.join(partsDir, 'manifest.json')}`);
  }
  const linkCheck = readJsonIfExists(path.join(partsDir, 'link-check.json'));
  const autoFixesRaw = readJsonIfExists(path.join(partsDir, 'autofixes-applied.json'));
  const autoFixMap = loadAutoFixMap(autoFixesRaw);

  const reserved = new Set(['manifest.json', 'link-check.json', 'autofixes-applied.json']);
  const partFiles = fs
    .readdirSync(partsDir)
    .filter((f) => f.endsWith('.json') && !reserved.has(f))
    .sort();

  const itemsById = new Map();
  const matchedAutoFixIds = new Set();
  const cleanNotesByKey = new Map();
  const coveredNewSet = new Set();
  const coveredOldSet = new Set();
  const partsLoaded = [];
  const duplicateIds = [];

  for (const file of partFiles) {
    const data = JSON.parse(fs.readFileSync(path.join(partsDir, file), 'utf8'));
    const partName = data.part || file.replace(/\.json$/i, '');
    partsLoaded.push(partName);

    for (const f of data.coveredNewFiles || []) {
      const n = normPath(f);
      if (n) coveredNewSet.add(n);
    }
    for (const f of data.coveredOldFiles || []) {
      const n = normPath(f);
      if (n) coveredOldSet.add(n);
    }

    for (const note of data.unchangedOrCleanNotes || []) {
      const nf = note.newFile ? normPath(note.newFile) : null;
      const of = note.oldFile ? normPath(note.oldFile) : null;
      if (nf) coveredNewSet.add(nf);
      if (of) coveredOldSet.add(of);
      const key = `${nf || ''}|${of || ''}|${note.entity || ''}`;
      if (!cleanNotesByKey.has(key)) {
        cleanNotesByKey.set(key, {
          part: partName,
          entity: note.entity || nf || of || 'Unbekannt',
          newFile: nf,
          oldFile: of,
          note: note.note || '',
        });
      }
    }

    for (const rawItem of data.items || []) {
      if (!rawItem?.id) continue;
      if (itemsById.has(rawItem.id)) {
        duplicateIds.push(rawItem.id);
        continue;
      }
      const item = {
        ...rawItem,
        sourcePart: rawItem.sourcePart || partName,
        newFile: rawItem.newFile ? normPath(rawItem.newFile) : null,
        oldFile: rawItem.oldFile ? normPath(rawItem.oldFile) : null,
        status: rawItem.status || 'open',
      };
      if (item.newFile) coveredNewSet.add(item.newFile);
      if (item.oldFile) coveredOldSet.add(item.oldFile);

      const fix = autoFixMap.get(item.id);
      if (fix) {
        matchedAutoFixIds.add(item.id);
        item.autoFix = {
          applied: fix.applied,
          description: fix.description,
          beforeValue: fix.beforeValue,
          afterValue: fix.afterValue,
          commit: fix.commit,
        };
        if (fix.applied) {
          item.status = 'auto_fixed';
        }
      }
      itemsById.set(item.id, item);
    }
  }

  const items = [...itemsById.values()];

  // Ensure every broken link from link-check.json is represented in items
  let brokenLinksAddedFromCheck = 0;
  const brokenLinks = Array.isArray(linkCheck?.broken) ? linkCheck.broken : [];
  for (let i = 0; i < brokenLinks.length; i++) {
    const entry = brokenLinks[i];
    const url = entry?.url;
    if (!url) continue;
    const target = normUrl(url);
    const alreadyCovered = items.some((it) => itemMentionsUrl(it, target));
    if (alreadyCovered) continue;

    const files = Array.isArray(entry.files) ? entry.files.map(normPath).filter(Boolean) : [];
    const primaryFile = files[0] || null;
    const { entityType, entitySlug } = primaryFile
      ? inferEntityFromFile(primaryFile)
      : { entityType: 'structure', entitySlug: 'link-check' };

    let host = url;
    try {
      host = new URL(url).host;
    } catch {
      // keep raw url
    }

    const statusLabel = entry.status ? `HTTP ${entry.status}` : entry.error || 'Fehler';
    const id = `link-check-broken-${String(i + 1).padStart(2, '0')}`;
    const item = {
      id,
      sourcePart: 'link-check',
      entityType,
      entitySlug,
      entityTitle: `Defekter Link (${host})`,
      category: 'Link- / Bild- / Referenzfehler',
      severity: entry.status === 404 || entry.error === 'ENOTFOUND' ? 'high' : 'medium',
      status: 'open',
      autoFixCandidate: false,
      autoFixProposal: null,
      summary: `Externer Link nicht erreichbar (${statusLabel}): ${url}`,
      newFile: primaryFile,
      oldFile: null,
      field: 'url',
      oldVersion: null,
      newVersion: url,
      context:
        `Automatischer Link-Check meldet ${statusLabel} für ${url}.` +
        (entry.finalUrl ? ` Weitergeleitet zu: ${entry.finalUrl}.` : '') +
        (files.length > 0 ? ` Verwendet in: ${files.join(', ')}.` : ''),
      sources: [{ label: `Link-Check (${statusLabel})`, url }],
      recommendation: {
        action: 'fix_manual',
        confidence: 'medium',
        reason: `URL antwortete mit ${statusLabel}; bitte prüfen, aktualisieren oder als Archivlink/entfernt markieren.`,
      },
      applySpec: {
        kind: 'manual_ai',
        file: primaryFile,
        oldValue: url,
        newValue: null,
      },
    };

    const fix = autoFixMap.get(id);
    if (fix) {
      matchedAutoFixIds.add(id);
      item.autoFix = {
        applied: fix.applied,
        description: fix.description,
        beforeValue: fix.beforeValue,
        afterValue: fix.afterValue,
        commit: fix.commit,
      };
      if (fix.applied) item.status = 'auto_fixed';
    }

    items.push(item);
    brokenLinksAddedFromCheck++;
  }

  // Ensure any applied auto-fix whose itemId was not in any part is still preserved as an item
  for (const [id, fix] of autoFixMap.entries()) {
    if (matchedAutoFixIds.has(id)) continue;
    const { entityType, entitySlug } = fix.file
      ? inferEntityFromFile(fix.file)
      : { entityType: 'structure', entitySlug: id };
    items.push({
      id,
      sourcePart: 'autofixes-applied',
      entityType,
      entitySlug,
      entityTitle: `Auto-Fix: ${entitySlug}`,
      category: 'Inhaltlicher Fehler / Veraltet',
      severity: 'low',
      status: fix.applied ? 'auto_fixed' : 'open',
      autoFixCandidate: true,
      autoFixProposal: fix.description || null,
      summary: fix.description || 'Automatisch angewendeter Fix',
      newFile: fix.file || null,
      oldFile: null,
      field: fix.field || 'body',
      oldVersion: fix.beforeValue ?? null,
      newVersion: fix.afterValue ?? null,
      context: `Direkt im Fix-Schritt angewendete Korrektur${fix.file ? ` in ${fix.file}` : ''}: ${fix.description || ''}`,
      sources: [],
      recommendation: {
        action: 'keep_autofix',
        confidence: 'high',
        reason: fix.description || 'Eindeutige Korrektur bereits automatisch angewendet.',
      },
      applySpec: {
        kind: 'replace_text',
        file: fix.file || null,
        field: fix.field || undefined,
        oldValue: fix.beforeValue ?? null,
        newValue: fix.afterValue ?? null,
      },
      autoFix: {
        applied: fix.applied,
        description: fix.description,
        beforeValue: fix.beforeValue,
        afterValue: fix.afterValue,
        commit: fix.commit,
      },
    });
  }

  // Sort items deterministically by severity then category then id
  const sevRank = new Map(SEVERITIES.map((s, idx) => [s, idx]));
  items.sort((a, b) => {
    const sa = sevRank.has(a.severity) ? sevRank.get(a.severity) : 99;
    const sb = sevRank.has(b.severity) ? sevRank.get(b.severity) : 99;
    if (sa !== sb) return sa - sb;
    return String(a.id).localeCompare(String(b.id));
  });

  // Coverage stats against manifest
  const allNewFiles = (manifest.allNewFiles || []).map(normPath);
  const allOldDeFiles = (manifest.allOldDeFiles || []).map(normPath);
  const missingNewFiles = allNewFiles.filter((f) => !coveredNewSet.has(f));
  const missingOldDeFiles = allOldDeFiles.filter((f) => !coveredOldSet.has(f));

  const pct = (covered, total) => (total === 0 ? 100 : Math.round((covered / total) * 1000) / 10);

  const byCategory = Object.fromEntries(CATEGORIES.map((c) => [c, 0]));
  const bySeverity = Object.fromEntries(SEVERITIES.map((s) => [s, 0]));
  const byEntityType = {};
  const byStatus = { open: 0, auto_fixed: 0 };
  const byRecommendation = {
    keep_new: 0,
    restore_old: 0,
    delete: 0,
    merge: 0,
    fix_manual: 0,
    keep_autofix: 0,
  };

  let autoFixCandidatesCount = 0;
  for (const item of items) {
    increment(byCategory, item.category);
    increment(bySeverity, item.severity);
    increment(byEntityType, item.entityType);
    increment(byStatus, item.status);
    increment(byRecommendation, item.recommendation?.action || 'fix_manual');
    if (item.autoFixCandidate) autoFixCandidatesCount++;
  }

  const report = {
    generatedAt: new Date().toISOString(),
    manifestGeneratedAt: manifest.generatedAt || null,
    linkCheckAt: linkCheck?.checkedAt || null,
    coverage: {
      newFiles: {
        total: allNewFiles.length,
        covered: allNewFiles.length - missingNewFiles.length,
        percent: pct(allNewFiles.length - missingNewFiles.length, allNewFiles.length),
        missing: missingNewFiles,
      },
      oldDeFiles: {
        total: allOldDeFiles.length,
        covered: allOldDeFiles.length - missingOldDeFiles.length,
        percent: pct(allOldDeFiles.length - missingOldDeFiles.length, allOldDeFiles.length),
        missing: missingOldDeFiles,
      },
      oldEnFilesCount: manifest.counts?.oldEnFiles ?? (manifest.allOldEnFiles || []).length,
      brokenRefs: manifest.counts?.brokenRefs ?? (manifest.brokenRefs || []).length,
      missingAssets: manifest.counts?.missingAssets ?? (manifest.missingAssets || []).length,
      partsLoaded,
      duplicateIdsSkipped: duplicateIds,
    },
    summary: {
      totalItems: items.length,
      autoFixedCount: byStatus.auto_fixed || 0,
      autoFixCandidatesCount,
      unchangedOrCleanCount: cleanNotesByKey.size,
      brokenLinksTotal: brokenLinks.length,
      brokenLinksAddedFromCheck,
      byCategory,
      bySeverity,
      byEntityType,
      byStatus,
      byRecommendation,
    },
    unchangedOrCleanNotes: [...cleanNotesByKey.values()],
    items,
  };

  if (options.write !== false) {
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, JSON.stringify(report, null, 2) + '\n', 'utf8');
  }

  return report;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const report = mergeReport();
  const { coverage, summary } = report;
  console.log(
    `Audit-Report erstellt: ${summary.totalItems} Items (${summary.autoFixedCount} auto-fixed, ${summary.brokenLinksAddedFromCheck} aus Link-Check ergänzt), ${summary.unchangedOrCleanCount} unauffällige Dateien.`
  );
  console.log(
    `Abdeckung Neu: ${coverage.newFiles.covered}/${coverage.newFiles.total} (${coverage.newFiles.percent}%) | Alt (de): ${coverage.oldDeFiles.covered}/${coverage.oldDeFiles.total} (${coverage.oldDeFiles.percent}%)`
  );
  if (coverage.newFiles.missing.length > 0 || coverage.oldDeFiles.missing.length > 0) {
    console.log(
      `Noch fehlend: ${coverage.newFiles.missing.length} neue, ${coverage.oldDeFiles.missing.length} alte Dateien.`
    );
  }
}
