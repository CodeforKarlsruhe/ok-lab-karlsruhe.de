import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ACTION_LABELS = {
  keep_new: 'Neue Fassung behalten',
  restore_old: 'Alte Fassung übernehmen',
  delete: 'Eintrag löschen',
  keep_autofix: 'Auto-Fix behalten',
  revert_autofix: 'Auto-Fix rückgängig machen',
  custom: 'Eigene Anweisung / Merge',
  merge: 'Zusammenführen (Merge)',
  fix_manual: 'Manuelle Korrektur',
};

/**
 * Ensures target path stays strictly inside `<rootDir>/src/content/`.
 * Rejects path traversal, null bytes, and paths outside `src/content/`.
 */
export function resolveSafeContentPath(rootDir, relPath) {
  if (typeof relPath !== 'string' || !relPath.trim() || relPath.includes('\0')) {
    return { ok: false, reason: 'Ungültiger Dateipfad' };
  }
  const contentRoot = path.resolve(rootDir, 'src/content');
  const resolved = path.resolve(rootDir, relPath.trim());
  const rel = path.relative(contentRoot, resolved);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) {
    return {
      ok: false,
      reason: `Pfad liegt außerhalb von src/content/: ${relPath}`,
    };
  }
  return { ok: true, fullPath: resolved, relPath: relPath.trim().replace(/\\/g, '/') };
}

function getNestedValue(obj, dotPath) {
  const keys = dotPath.split('.');
  let cur = obj;
  for (const k of keys) {
    if (cur == null || typeof cur !== 'object' || !(k in cur))
      return { found: false, value: undefined };
    cur = cur[k];
  }
  return { found: true, value: cur };
}

function setNestedValue(obj, dotPath, value) {
  const keys = dotPath.split('.');
  let cur = obj;
  for (let i = 0; i < keys.length - 1; i++) {
    const k = keys[i];
    if (cur[k] == null || typeof cur[k] !== 'object') {
      return false;
    }
    cur = cur[k];
  }
  const leaf = keys[keys.length - 1];
  if (value === undefined) {
    delete cur[leaf];
  } else {
    cur[leaf] = value;
  }
  return true;
}

function parseYamlScalar(raw) {
  const t = raw.trim();
  if (t === '' || t === 'null' || t === '~') return null;
  if (t === 'true') return true;
  if (t === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(t)) return Number(t);
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
    const inner = t.slice(1, -1);
    return t.startsWith('"')
      ? inner.replace(/\\"/g, '"').replace(/\\\\/g, '\\')
      : inner.replace(/''/g, "'");
  }
  return t;
}

function formatYamlScalar(val, existingRaw = '') {
  if (val === null) return 'null';
  if (typeof val === 'boolean' || typeof val === 'number') return String(val);
  const s = String(val);
  if (s === '') return "''";
  if (s.includes('\n') || s.includes('\r')) return null; // complex multiline -> let AI handle
  const trimmed = existingRaw.trim();
  const preferSingle = trimmed.startsWith("'");
  const preferDouble = trimmed.startsWith('"');
  const needsQuotes =
    /^[\s!@#%&*|>'"`{\[]/.test(s) ||
    /[:#]\s/.test(s) ||
    /:\s*$/.test(s) ||
    /\s$/.test(s) ||
    ['true', 'false', 'null', '~', 'yes', 'no'].includes(s.toLowerCase());
  if (preferSingle || (needsQuotes && !preferDouble && !s.includes("'"))) {
    return `'${s.replace(/'/g, "''")}'`;
  }
  if (preferDouble || needsQuotes) {
    return `"${s.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
  }
  return s;
}

function valuesEqual(a, b) {
  if (a === b) return true;
  if ((a === null || a === undefined || a === '') && (b === null || b === undefined || b === '')) {
    return true;
  }
  return String(a) === String(b);
}

function pickFieldTargetValue(currentValue, oldValue, newValue, isRevert = false) {
  if (isRevert) {
    if (valuesEqual(currentValue, newValue) && oldValue !== undefined) {
      return { ok: true, target: oldValue };
    }
    return {
      ok: false,
      reason: 'Aktueller Feldwert stimmt nicht mit Auto-Fix-Nachher-Wert überein',
    };
  }
  // Workers typically set oldValue = current value in file, newValue = target value.
  // Also handle literal schema order (oldValue = old site, newValue = current new site).
  if (oldValue !== undefined && newValue !== undefined) {
    if (valuesEqual(currentValue, oldValue)) return { ok: true, target: newValue };
    if (valuesEqual(currentValue, newValue)) return { ok: true, target: oldValue };
    return {
      ok: false,
      reason: 'Aktueller Feldwert weicht sowohl von oldValue als auch newValue ab',
    };
  }
  if (newValue !== undefined) return { ok: true, target: newValue };
  if (oldValue !== undefined) return { ok: true, target: oldValue };
  return { ok: false, reason: 'Kein Zielwert in applySpec definiert' };
}

function prepareSetField(fullPath, rawField, oldValue, newValue, isRevert = false) {
  const field = String(rawField || '')
    .replace(/^frontmatter\./, '')
    .trim();
  if (!field) return { ok: false, reason: 'Kein Feldname angegeben' };

  const content = fs.readFileSync(fullPath, 'utf8');

  if (fullPath.endsWith('.json')) {
    let data;
    try {
      data = JSON.parse(content);
    } catch {
      return { ok: false, reason: 'JSON-Datei konnte nicht geparst werden' };
    }
    const cur = getNestedValue(data, field);
    const picked = pickFieldTargetValue(cur.found ? cur.value : null, oldValue, newValue, isRevert);
    if (!picked.ok) return picked;
    if (
      typeof picked.target === 'object' &&
      picked.target !== null &&
      !Array.isArray(picked.target)
    ) {
      return {
        ok: false,
        reason: 'Komplexes Objektfeld wird sicherheitshalber per KI-Briefing aktualisiert',
      };
    }
    if (!setNestedValue(data, field, picked.target)) {
      return { ok: false, reason: `JSON-Pfad "${field}" existiert nicht vollständig` };
    }
    const nextContent = JSON.stringify(data, null, 2) + '\n';
    return {
      ok: true,
      nextContent,
      summary: `JSON-Feld "${field}" gesetzt auf ${JSON.stringify(picked.target)}`,
    };
  }

  if (fullPath.endsWith('.md')) {
    if (field.includes('.')) {
      return {
        ok: false,
        reason: `Verschachteltes YAML-Feld "${field}" wird per KI-Briefing aktualisiert`,
      };
    }
    const eol = content.includes('\r\n') ? '\r\n' : '\n';
    const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!match) return { ok: false, reason: 'Kein YAML-Frontmatter gefunden' };

    const fmLines = match[1].split(/\r?\n/);
    const keyRe = new RegExp(`^(${field.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}):(.*)$`);
    const idx = fmLines.findIndex((line) => keyRe.test(line));

    let currentVal = null;
    let existingRaw = '';
    if (idx !== -1) {
      existingRaw = fmLines[idx].match(keyRe)[2];
      // Guard against multiline YAML block (array/object under this key)
      if (
        existingRaw.trim() === '' &&
        idx + 1 < fmLines.length &&
        /^\s+\S/.test(fmLines[idx + 1])
      ) {
        return {
          ok: false,
          reason: `Mehrzeiliges YAML-Feld "${field}" wird per KI-Briefing aktualisiert`,
        };
      }
      currentVal = parseYamlScalar(existingRaw);
    }

    const picked = pickFieldTargetValue(currentVal, oldValue, newValue, isRevert);
    if (!picked.ok) return picked;

    if (
      Array.isArray(picked.target) ||
      (typeof picked.target === 'object' && picked.target !== null)
    ) {
      return {
        ok: false,
        reason: `Komplexer Wert für YAML-Feld "${field}" wird per KI-Briefing aktualisiert`,
      };
    }

    const formatted = formatYamlScalar(picked.target, existingRaw);
    if (formatted === null) {
      return {
        ok: false,
        reason: `Mehrzeiliger Wert für "${field}" wird per KI-Briefing aktualisiert`,
      };
    }

    if (idx !== -1) {
      fmLines[idx] = `${field}: ${formatted}`;
    } else {
      fmLines.push(`${field}: ${formatted}`);
    }

    const nextFm = `---${eol}${fmLines.join(eol)}${eol}---`;
    const nextContent = nextFm + content.slice(match[0].length);
    return {
      ok: true,
      nextContent,
      summary: `Frontmatter-Feld "${field}" gesetzt auf ${formatted}`,
    };
  }

  return { ok: false, reason: 'Dateityp wird für set_field nicht unterstützt' };
}

function countOccurrences(haystack, needle) {
  let count = 0;
  let pos = 0;
  while ((pos = haystack.indexOf(needle, pos)) !== -1) {
    count++;
    pos += needle.length;
  }
  return count;
}

function prepareReplaceText(fullPath, searchCandidate, replaceCandidate, allowReverse = false) {
  const content = fs.readFileSync(fullPath, 'utf8');
  const eol = content.includes('\r\n') ? '\r\n' : '\n';
  const normalizedContent = content.replace(/\r\n/g, '\n');

  const tryPair = (search, replacement) => {
    if (typeof search !== 'string' || !search || typeof replacement !== 'string') return null;
    const normSearch = search.replace(/\r\n/g, '\n');
    const normReplace = replacement.replace(/\r\n/g, '\n');
    const hits = countOccurrences(normalizedContent, normSearch);
    if (hits !== 1) return { hits };
    const updatedNorm = normalizedContent.replace(normSearch, normReplace);
    const nextContent = eol === '\r\n' ? updatedNorm.replace(/\n/g, '\r\n') : updatedNorm;
    return { ok: true, nextContent, search: normSearch, replacement: normReplace };
  };

  let res = tryPair(searchCandidate, replaceCandidate);
  if (!res?.ok && allowReverse) {
    const rev = tryPair(replaceCandidate, searchCandidate);
    if (rev?.ok) res = rev;
  }

  if (!res || !res.ok) {
    const hits = res?.hits ?? 0;
    return {
      ok: false,
      reason:
        hits === 0
          ? 'Suchtext nicht eindeutig in Zieldatei gefunden'
          : `Suchtext kommt ${hits}-mal vor (nicht eindeutig)`,
    };
  }

  return {
    ok: true,
    nextContent: res.nextContent,
    summary: `Text ersetzt ("${res.search.slice(0, 48)}" -> "${res.replacement.slice(0, 48)}")`,
  };
}

export function planApply(report, decisionsObj, rootDir = process.cwd()) {
  const decisions = decisionsObj?.decisions || {};
  const deterministic = [];
  const aiBriefing = [];
  const kept = [];
  const undecided = [];

  for (const item of report?.items || []) {
    const dec = decisions[item.id];
    if (!dec || !dec.action) {
      undecided.push(item);
      continue;
    }

    const action = dec.action;
    const comment = typeof dec.comment === 'string' ? dec.comment.trim() : '';

    if ((action === 'keep_new' || action === 'keep_autofix') && !comment) {
      kept.push({ item, decision: dec });
      continue;
    }

    // Any free-text comment always routes to AI briefing so nuance is never lost
    if (comment) {
      aiBriefing.push({
        item,
        decision: dec,
        reason: 'Freitext-Kommentar vorhanden — manuelle/KI-Umsetzung erforderlich',
      });
      continue;
    }

    if (action === 'custom' || action === 'merge' || action === 'fix_manual') {
      aiBriefing.push({
        item,
        decision: dec,
        reason: `Aktion "${ACTION_LABELS[action] || action}" erfordert kontextuelle Bearbeitung`,
      });
      continue;
    }

    const spec = item.applySpec || {};
    const targetRel = spec.file || item.newFile;

    if (action === 'delete') {
      if (spec.kind !== 'delete_file') {
        aiBriefing.push({
          item,
          decision: dec,
          reason: `applySpec.kind ist "${spec.kind || 'fehlend'}" statt "delete_file"`,
        });
        continue;
      }
      const safe = resolveSafeContentPath(rootDir, targetRel);
      if (!safe.ok) {
        aiBriefing.push({ item, decision: dec, reason: safe.reason });
        continue;
      }
      if (!fs.existsSync(safe.fullPath)) {
        aiBriefing.push({
          item,
          decision: dec,
          reason: `Zieldatei existiert nicht: ${safe.relPath}`,
        });
        continue;
      }
      deterministic.push({
        kind: 'delete_file',
        item,
        decision: dec,
        file: safe.relPath,
        fullPath: safe.fullPath,
        summary: `Datei löschen: ${safe.relPath}`,
      });
      continue;
    }

    if (action === 'restore_old') {
      if (spec.kind !== 'set_field' && spec.kind !== 'replace_text') {
        aiBriefing.push({
          item,
          decision: dec,
          reason: `applySpec.kind "${spec.kind || 'manual_ai'}" nicht deterministisch anwendbar`,
        });
        continue;
      }
      const safe = resolveSafeContentPath(rootDir, targetRel);
      if (!safe.ok) {
        aiBriefing.push({ item, decision: dec, reason: safe.reason });
        continue;
      }
      if (!fs.existsSync(safe.fullPath)) {
        aiBriefing.push({
          item,
          decision: dec,
          reason: `Zieldatei existiert nicht: ${safe.relPath}`,
        });
        continue;
      }

      const prep =
        spec.kind === 'set_field'
          ? prepareSetField(
              safe.fullPath,
              spec.field || item.field,
              spec.oldValue,
              spec.newValue,
              false
            )
          : prepareReplaceText(safe.fullPath, spec.oldValue, spec.newValue, true);

      if (!prep.ok) {
        aiBriefing.push({ item, decision: dec, reason: prep.reason });
        continue;
      }

      deterministic.push({
        kind: spec.kind,
        item,
        decision: dec,
        file: safe.relPath,
        fullPath: safe.fullPath,
        nextContent: prep.nextContent,
        summary: prep.summary,
      });
      continue;
    }

    if (action === 'revert_autofix') {
      const af = item.autoFix;
      if (!af || af.beforeValue === undefined || af.afterValue === undefined) {
        aiBriefing.push({
          item,
          decision: dec,
          reason: 'Auto-Fix-Metadaten (beforeValue/afterValue) unvollständig',
        });
        continue;
      }
      const safe = resolveSafeContentPath(rootDir, targetRel);
      if (!safe.ok) {
        aiBriefing.push({ item, decision: dec, reason: safe.reason });
        continue;
      }
      if (!fs.existsSync(safe.fullPath)) {
        aiBriefing.push({
          item,
          decision: dec,
          reason: `Zieldatei existiert nicht: ${safe.relPath}`,
        });
        continue;
      }

      let prep = null;
      if (spec.kind === 'set_field' && (spec.field || item.field)) {
        prep = prepareSetField(
          safe.fullPath,
          spec.field || item.field,
          af.beforeValue,
          af.afterValue,
          true
        );
      }
      if (!prep || !prep.ok) {
        if (
          typeof af.beforeValue === 'string' &&
          typeof af.afterValue === 'string' &&
          af.afterValue.length > 0
        ) {
          prep = prepareReplaceText(safe.fullPath, af.afterValue, af.beforeValue, false);
        }
      }
      if (!prep || !prep.ok) {
        aiBriefing.push({
          item,
          decision: dec,
          reason: prep?.reason || 'Auto-Fix konnte nicht eindeutig rückgängig gemacht werden',
        });
        continue;
      }

      deterministic.push({
        kind: 'revert_autofix',
        item,
        decision: dec,
        file: safe.relPath,
        fullPath: safe.fullPath,
        nextContent: prep.nextContent,
        summary: `Auto-Fix rückgängig: ${prep.summary}`,
      });
      continue;
    }

    aiBriefing.push({
      item,
      decision: dec,
      reason: `Unbekannte Aktion "${action}"`,
    });
  }

  return { deterministic, aiBriefing, kept, undecided };
}

export function generateBriefingMarkdown(report, decisionsObj, options = {}) {
  const rootDir = options.rootDir || process.cwd();
  const plan = options.plan || planApply(report, decisionsObj, rootDir);
  const now = new Date().toISOString();
  const totalItems = report?.items?.length || 0;
  const decidedCount = totalItems - plan.undecided.length;

  const lines = [
    '# AI Apply Briefing — Content-Audit OK Lab Karlsruhe',
    '',
    `Erstellt am: ${now}`,
    '',
    '## Übersicht',
    '',
    `- **Geprüfte Items gesamt:** ${totalItems}`,
    `- **Entschieden:** ${decidedCount} (${plan.undecided.length} noch offen)`,
    `- **Deterministisch anwendbar (via \`node tools/audit/apply.mjs\`):** ${plan.deterministic.length}`,
    `- **KI-Aufträge / Kommentare / Merges (unten gelistet):** ${plan.aiBriefing.length}`,
    `- **Ohne Änderung behalten (\`keep_new\` / \`keep_autofix\`):** ${plan.kept.length}`,
    '',
  ];

  lines.push('## 1. KI-Aufträge (Kommentare, Merges & manuelle Korrekturen)', '');
  if (plan.aiBriefing.length === 0) {
    lines.push('_Keine komplexen KI-Aufträge vorhanden._', '');
  } else {
    lines.push(
      'Arbeite die folgenden Aufträge der Reihe nach ab. Beachte dabei jeweils die Nutzer-Anweisung, den Vergleich Alt vs. Neu und den Dateipfad.',
      ''
    );

    plan.aiBriefing.forEach((entry, idx) => {
      const { item, decision, reason } = entry;
      const actionLabel = ACTION_LABELS[decision.action] || decision.action;
      lines.push(`### ${idx + 1}. [${item.id}] ${item.entityTitle || item.entitySlug}`);
      lines.push('');
      lines.push(`- **Entscheidung:** \`${decision.action}\` (${actionLabel})`);
      lines.push(`- **Kategorie / Severity:** ${item.category} · \`${item.severity}\``);
      if (item.newFile) lines.push(`- **Neue Datei:** \`${item.newFile}\``);
      if (item.oldFile) lines.push(`- **Alte Datei:** \`${item.oldFile}\``);
      if (item.field) lines.push(`- **Feld:** \`${item.field}\``);
      lines.push(`- **Grund für KI-Briefing:** ${reason}`);
      if (decision.comment && decision.comment.trim()) {
        lines.push(`- **Nutzer-Anweisung / Kommentar:**`);
        lines.push(`  > ${decision.comment.trim().replace(/\r?\n/g, '\n  > ')}`);
      }
      lines.push(`- **Zusammenfassung:** ${item.summary}`);
      if (item.oldVersion != null) {
        lines.push(`- **Alt (\`codeforka\`):** ${String(item.oldVersion).replace(/\r?\n/g, ' ')}`);
      }
      if (item.newVersion != null) {
        lines.push(`- **Neu (\`oklab-home\`):** ${String(item.newVersion).replace(/\r?\n/g, ' ')}`);
      }
      if (item.autoFix) {
        lines.push(
          `- **Angewendeter Auto-Fix:** ${item.autoFix.description || '(ohne Beschreibung)'} (\`${item.autoFix.beforeValue}\` -> \`${item.autoFix.afterValue}\`)`
        );
      }
      if (item.context) {
        lines.push(`- **Kontext:** ${item.context}`);
      }
      if (item.autoFixProposal) {
        lines.push(`- **Vorschlag:** ${item.autoFixProposal}`);
      }
      if (item.recommendation?.reason) {
        lines.push(
          `- **KI-Empfehlung (${item.recommendation.action}, ${item.recommendation.confidence}):** ${item.recommendation.reason}`
        );
      }
      lines.push('');
    });
  }

  lines.push('## 2. Deterministische Änderungen (`node tools/audit/apply.mjs`)', '');
  if (plan.deterministic.length === 0) {
    lines.push('_Keine deterministischen Änderungen ausstehend._', '');
  } else {
    lines.push('| Item-ID | Aktion | Datei | Änderung |');
    lines.push('| --- | --- | --- | --- |');
    for (const op of plan.deterministic) {
      const esc = (s) =>
        String(s || '')
          .replace(/\|/g, '\\|')
          .replace(/\r?\n/g, ' ');
      lines.push(
        `| \`${esc(op.item.id)}\` | \`${esc(op.kind)}\` | \`${esc(op.file)}\` | ${esc(op.summary)} |`
      );
    }
    lines.push('');
  }

  return {
    markdown: lines.join('\n'),
    stats: {
      totalItems,
      decidedCount,
      undecidedCount: plan.undecided.length,
      deterministicCount: plan.deterministic.length,
      aiBriefingCount: plan.aiBriefing.length,
      keptCount: plan.kept.length,
    },
  };
}

export function writeFileAtomic(targetPath, content) {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  const tmpPath = `${targetPath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, content, 'utf8');
  fs.renameSync(tmpPath, targetPath);
}

export function applyDecisions(options = {}) {
  const rootDir = options.rootDir || process.cwd();
  const reportPath = options.reportPath || path.join(rootDir, 'tools/audit/audit-report.json');
  const decisionsPath = options.decisionsPath || path.join(rootDir, 'tools/audit/decisions.json');
  const briefingPath =
    options.briefingPath || path.join(rootDir, 'tools/audit/ai-apply-briefing.md');
  const dryRun = Boolean(options.dryRun);

  if (!fs.existsSync(reportPath)) {
    throw new Error(
      `audit-report.json nicht gefunden unter ${reportPath}. Bitte zuerst merge-report.mjs ausführen.`
    );
  }
  const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
  const decisionsObj = fs.existsSync(decisionsPath)
    ? JSON.parse(fs.readFileSync(decisionsPath, 'utf8'))
    : { updatedAt: null, decisions: {} };

  const plan = planApply(report, decisionsObj, rootDir);
  const applied = [];
  const failed = [];

  // Execute deterministic ops (handle multiple ops on same file sequentially by re-evaluating on live file)
  const touchedFiles = new Set();
  for (const op of plan.deterministic) {
    if (dryRun) {
      applied.push({
        id: op.item.id,
        kind: op.kind,
        file: op.file,
        summary: op.summary,
        dryRun: true,
      });
      continue;
    }

    try {
      if (op.kind === 'delete_file') {
        if (fs.existsSync(op.fullPath)) {
          fs.unlinkSync(op.fullPath);
        }
        touchedFiles.add(op.file);
        applied.push({ id: op.item.id, kind: op.kind, file: op.file, summary: op.summary });
      } else {
        // Re-prepare if an earlier op already edited this same file so changes compose cleanly
        let nextContent = op.nextContent;
        if (touchedFiles.has(op.file)) {
          const spec = op.item.applySpec || {};
          let rep = null;
          if (op.kind === 'set_field') {
            rep = prepareSetField(
              op.fullPath,
              spec.field || op.item.field,
              spec.oldValue,
              spec.newValue,
              false
            );
          } else if (op.kind === 'replace_text') {
            rep = prepareReplaceText(op.fullPath, spec.oldValue, spec.newValue, true);
          } else if (op.kind === 'revert_autofix') {
            const af = op.item.autoFix;
            if (spec.kind === 'set_field' && (spec.field || op.item.field)) {
              rep = prepareSetField(
                op.fullPath,
                spec.field || op.item.field,
                af.beforeValue,
                af.afterValue,
                true
              );
            }
            if (!rep?.ok) {
              rep = prepareReplaceText(op.fullPath, af.afterValue, af.beforeValue, false);
            }
          }
          if (!rep?.ok) {
            plan.aiBriefing.push({
              item: op.item,
              decision: op.decision,
              reason: `Konflikt nach vorheriger Änderung an ${op.file}: ${rep?.reason || 'unbekannt'}`,
            });
            failed.push({ id: op.item.id, file: op.file, reason: rep?.reason || 'Konflikt' });
            continue;
          }
          nextContent = rep.nextContent;
        }
        writeFileAtomic(op.fullPath, nextContent);
        touchedFiles.add(op.file);
        applied.push({ id: op.item.id, kind: op.kind, file: op.file, summary: op.summary });
      }
    } catch (err) {
      plan.aiBriefing.push({
        item: op.item,
        decision: op.decision,
        reason: `Fehler beim Anwenden: ${err.message}`,
      });
      failed.push({ id: op.item.id, file: op.file, reason: err.message });
    }
  }

  const { markdown, stats } = generateBriefingMarkdown(report, decisionsObj, { rootDir, plan });
  if (!dryRun) {
    writeFileAtomic(briefingPath, markdown);
  }

  return {
    dryRun,
    applied,
    failed,
    aiBriefingCount: plan.aiBriefing.length,
    keptCount: plan.kept.length,
    undecidedCount: plan.undecided.length,
    briefingPath,
    markdown,
    stats,
  };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const res = applyDecisions({ dryRun });
  const prefix = dryRun ? '[DRY-RUN] ' : '';
  console.log(`${prefix}Zusammenfassung:`);
  console.log(`  Deterministisch ${dryRun ? 'geplant' : 'angewendet'}: ${res.applied.length}`);
  for (const a of res.applied) {
    console.log(`    - [${a.id}] (${a.kind}) ${a.file}: ${a.summary}`);
  }
  if (res.failed.length > 0) {
    console.log(`  In KI-Briefing umgeleitet (Fehler/Konflikt): ${res.failed.length}`);
  }
  console.log(`  KI-Briefing-Aufträge: ${res.aiBriefingCount}`);
  console.log(`  Unverändert behalten: ${res.keptCount}`);
  console.log(`  Noch unentschieden: ${res.undecidedCount}`);
  if (!dryRun) {
    console.log(`  Briefing geschrieben: ${path.relative(process.cwd(), res.briefingPath)}`);
  } else {
    console.log(
      '  Hinweis: Mit `node tools/audit/apply.mjs` (ohne --dry-run) werden Änderungen & Briefing geschrieben.'
    );
  }
}
