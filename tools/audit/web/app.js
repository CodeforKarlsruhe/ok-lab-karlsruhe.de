const CATEGORIES = [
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

const SEVERITIES = ['critical', 'high', 'medium', 'low', 'info'];

const SEVERITY_LABELS = {
  critical: 'Kritisch',
  high: 'Hoch',
  medium: 'Mittel',
  low: 'Niedrig',
  info: 'Info',
};

const ACTION_LABELS = {
  keep_new: 'Neue Fassung behalten',
  restore_old: 'Alte Fassung übernehmen',
  delete: 'Eintrag löschen',
  keep_autofix: 'Auto-Fix behalten',
  revert_autofix: 'Auto-Fix rückgängig',
  custom: 'Eigene Anweisung / Merge',
  merge: 'Merge',
  fix_manual: 'Manuell beheben',
};

const CONFIDENCE_LABELS = {
  high: 'Hoch',
  medium: 'Mittel',
  low: 'Niedrig',
};

const state = {
  report: null,
  decisions: {},
  updatedAt: null,
  activeTab: 'items',
  groupMode: 'flat',
  selectedId: null,
  filters: {
    search: '',
    category: 'all',
    entityType: 'all',
    severity: 'all',
    status: 'all',
    recommendation: 'all',
  },
  cleanFilter: {
    search: '',
    part: 'all',
  },
  lastBriefing: null,
  saveTimer: null,
  saving: false,
  pendingSave: false,
};

const $ = (id) => document.getElementById(id);

function esc(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeHref(url) {
  if (typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return null;
}

function setSaveStatus(mode, text) {
  const el = $('save-indicator');
  el.className = `save-indicator ${mode ? `is-${mode}` : ''}`;
  el.textContent = text;
}

async function persistDecisions() {
  if (state.saving) {
    state.pendingSave = true;
    return;
  }
  state.saving = true;
  state.pendingSave = false;
  setSaveStatus('saving', 'Speichert …');
  try {
    const res = await fetch('/api/decisions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ decisions: state.decisions }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    state.updatedAt = data.updatedAt;
    const t = new Date(data.updatedAt).toLocaleTimeString('de-DE');
    setSaveStatus('saved', `Gespeichert · ${t}`);
  } catch (err) {
    setSaveStatus('error', `Speicherfehler: ${err.message}`);
  } finally {
    state.saving = false;
    if (state.pendingSave) {
      persistDecisions();
    }
  }
}

function scheduleSave(immediate = false) {
  if (state.saveTimer) {
    clearTimeout(state.saveTimer);
    state.saveTimer = null;
  }
  if (immediate) {
    persistDecisions();
  } else {
    setSaveStatus('saving', 'Ungespeicherte Änderung …');
    state.saveTimer = setTimeout(() => {
      state.saveTimer = null;
      persistDecisions();
    }, 400);
  }
}

function getDecision(id) {
  return state.decisions[id] || null;
}

function isDecided(id) {
  return Boolean(state.decisions[id]?.action);
}

function getItemDecisionButtons(item) {
  if (item.status === 'auto_fixed') {
    return [
      { key: '1', action: 'keep_autofix', label: 'Auto-Fix behalten' },
      { key: '2', action: 'revert_autofix', label: 'Auto-Fix rückgängig' },
      { key: '3', action: 'delete', label: 'Eintrag löschen' },
      { key: '4', action: 'custom', label: 'Eigene Anweisung / Merge' },
      { key: '5', action: 'keep_new', label: 'Neue Fassung behalten' },
    ];
  }
  const recAction = item.recommendation?.action || 'fix_manual';
  return [
    { key: '1', action: 'keep_new', label: 'Neue Fassung behalten' },
    { key: '2', action: 'restore_old', label: 'Alte Fassung übernehmen' },
    { key: '3', action: 'delete', label: 'Eintrag löschen' },
    { key: '4', action: 'custom', label: 'Eigene Anweisung / Merge' },
    {
      key: '5',
      action: recAction,
      label: `Empfehlung (${ACTION_LABELS[recAction] || recAction})`,
      isRecShortcut: true,
    },
  ];
}

function getRecommendedDecisionAction(item) {
  if (item.status === 'auto_fixed') return 'keep_autofix';
  return item.recommendation?.action || 'custom';
}

function setItemDecision(id, action, { focusComment = false } = {}) {
  const existing = state.decisions[id] || {};
  state.decisions[id] = {
    action,
    comment: existing.comment || '',
    decidedAt: new Date().toISOString(),
  };
  scheduleSave(true);
  renderHeaderMetrics();
  renderItemList();
  renderDetailPane();
  if (focusComment) {
    const ta = $('detail-comment');
    if (ta) ta.focus();
  }
}

function clearItemDecision(id) {
  delete state.decisions[id];
  scheduleSave(true);
  renderHeaderMetrics();
  renderItemList();
  renderDetailPane();
}

function getFilteredItems() {
  const items = state.report?.items || [];
  const f = state.filters;
  const q = f.search.trim().toLowerCase();

  return items.filter((item) => {
    if (f.category !== 'all' && item.category !== f.category) return false;
    if (f.entityType !== 'all' && item.entityType !== f.entityType) return false;
    if (f.severity !== 'all' && item.severity !== f.severity) return false;
    if (f.recommendation !== 'all') {
      const rec =
        item.status === 'auto_fixed' && f.recommendation === 'keep_autofix'
          ? 'keep_autofix'
          : item.recommendation?.action;
      if (rec !== f.recommendation) return false;
    }
    if (f.status === 'open' && item.status !== 'open') return false;
    if (f.status === 'auto_fixed' && item.status !== 'auto_fixed') return false;
    if (f.status === 'decided' && !isDecided(item.id)) return false;
    if (f.status === 'undecided' && isDecided(item.id)) return false;

    if (q) {
      const hay = [
        item.id,
        item.entityTitle,
        item.entitySlug,
        item.summary,
        item.newFile,
        item.oldFile,
        item.field,
        item.context,
        item.category,
      ]
        .filter(Boolean)
        .join('\n')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function populateFilterOptions() {
  const items = state.report?.items || [];

  const catCounts = Object.fromEntries(CATEGORIES.map((c) => [c, 0]));
  const entCounts = {};
  const sevCounts = Object.fromEntries(SEVERITIES.map((s) => [s, 0]));

  for (const it of items) {
    catCounts[it.category] = (catCounts[it.category] || 0) + 1;
    entCounts[it.entityType] = (entCounts[it.entityType] || 0) + 1;
    sevCounts[it.severity] = (sevCounts[it.severity] || 0) + 1;
  }

  const catSel = $('filter-category');
  const allCats = [...new Set([...CATEGORIES, ...Object.keys(catCounts)])];
  catSel.innerHTML =
    `<option value="all">Kategorie: Alle (${items.length})</option>` +
    allCats
      .map((c) => `<option value="${esc(c)}">${esc(c)} (${catCounts[c] || 0})</option>`)
      .join('');

  const entSel = $('filter-entity');
  const sortedEnts = Object.keys(entCounts).sort();
  entSel.innerHTML =
    `<option value="all">Entität: Alle</option>` +
    sortedEnts
      .map((e) => `<option value="${esc(e)}">${esc(e)} (${entCounts[e]})</option>`)
      .join('');

  const sevSel = $('filter-severity');
  sevSel.innerHTML =
    `<option value="all">Severity: Alle</option>` +
    SEVERITIES.map(
      (s) => `<option value="${s}">${SEVERITY_LABELS[s]} (${sevCounts[s] || 0})</option>`
    ).join('');

  // Clean notes part filter
  const notes = state.report?.unchangedOrCleanNotes || [];
  const parts = [...new Set(notes.map((n) => n.part).filter(Boolean))].sort();
  $('clean-part-filter').innerHTML =
    `<option value="all">Alle Parts (${notes.length})</option>` +
    parts
      .map(
        (p) =>
          `<option value="${esc(p)}">${esc(p)} (${notes.filter((n) => n.part === p).length})</option>`
      )
      .join('');
}

function renderHeaderMetrics() {
  const items = state.report?.items || [];
  const total = items.length;
  const decided = items.filter((it) => isDecided(it.id)).length;
  const pct = total === 0 ? 100 : Math.round((decided / total) * 100);

  $('progress-text').textContent = `${decided} / ${total} entschieden`;
  $('progress-pct').textContent = `${pct} %`;
  $('progress-fill').style.width = `${pct}%`;
  $('progress-bar-wrap').setAttribute('aria-valuenow', String(pct));

  const autoFixed = state.report?.summary?.autoFixedCount || 0;
  const afEl = $('kpi-autofix');
  afEl.textContent = `${autoFixed} Auto-Fixes`;
  afEl.className = `kpi-pill ${autoFixed > 0 ? 'is-ok' : ''}`;

  const cov = state.report?.coverage;
  const covEl = $('kpi-coverage');
  if (cov) {
    const newPct = cov.newFiles.percent;
    const oldPct = cov.oldDeFiles.percent;
    const full = cov.newFiles.missing.length === 0 && cov.oldDeFiles.missing.length === 0;
    covEl.textContent = full
      ? `100 % Abdeckung (${cov.newFiles.total} neu · ${cov.oldDeFiles.total} alt)`
      : `Abdeckung: ${newPct} % neu · ${oldPct} % alt`;
    covEl.className = `kpi-pill ${full ? 'is-ok' : 'is-warn'}`;
  }

  $('tab-count-items').textContent = String(total);
  $('tab-count-clean').textContent = String(state.report?.unchangedOrCleanNotes?.length || 0);
}

function renderItemRow(item) {
  const dec = getDecision(item.id);
  const selected = item.id === state.selectedId;
  const fileLabel = item.newFile || item.oldFile || item.field || '';
  const decBadge = dec?.action
    ? `<span class="badge badge-dec-${esc(dec.action)}">${esc(ACTION_LABELS[dec.action] || dec.action)}</span>`
    : item.status === 'auto_fixed'
      ? '<span class="badge badge-autofix">Auto-Fix</span>'
      : '';

  return `
    <button
      type="button"
      class="list-item ${selected ? 'is-selected' : ''} ${dec?.action ? 'is-decided' : ''}"
      data-id="${esc(item.id)}"
    >
      <div class="list-item-top">
        <span class="badge sev-${esc(item.severity)}">${esc(SEVERITY_LABELS[item.severity] || item.severity)}</span>
        ${decBadge}
      </div>
      <div class="list-item-title">${esc(item.entityTitle || item.entitySlug || item.id)}</div>
      <div class="list-item-summary">${esc(item.summary)}</div>
      <div class="list-item-foot">
        <span class="list-item-file" title="${esc(fileLabel)}">${esc(fileLabel)}</span>
        <span>${esc(item.entityType)}</span>
      </div>
    </button>
  `;
}

function renderItemList() {
  const listEl = $('item-list');
  const filtered = getFilteredItems();

  if (filtered.length === 0) {
    state.selectedId = null;
  } else if (!filtered.some((it) => it.id === state.selectedId)) {
    state.selectedId = filtered[0].id;
  }

  $('filter-summary').textContent =
    `${filtered.length} von ${state.report?.items?.length || 0} Einträgen`;

  const bulkEligible = filtered.filter(
    (it) =>
      !isDecided(it.id) && (it.recommendation?.confidence === 'high' || it.status === 'auto_fixed')
  );
  $('bulk-count').textContent = String(bulkEligible.length);
  $('btn-bulk-high-conf').disabled = bulkEligible.length === 0;

  if (filtered.length === 0) {
    listEl.innerHTML =
      '<div class="empty-state">Keine Einträge entsprechen dem aktuellen Filter.</div>';
    return;
  }

  if (state.groupMode === 'category') {
    const groups = new Map();
    for (const it of filtered) {
      const cat = it.category || 'Sonstiges';
      if (!groups.has(cat)) groups.set(cat, []);
      groups.get(cat).push(it);
    }
    let html = '';
    for (const [cat, groupItems] of groups.entries()) {
      html += `<div class="list-group-header"><span>${esc(cat)}</span><span>${groupItems.length}</span></div>`;
      html += groupItems.map(renderItemRow).join('');
    }
    listEl.innerHTML = html;
  } else {
    listEl.innerHTML = filtered.map(renderItemRow).join('');
  }
}

function renderDiffText(val, emptyLabel) {
  if (val === null || val === undefined || val === '') {
    return `<span class="diff-empty">${esc(emptyLabel)}</span>`;
  }
  return esc(typeof val === 'string' ? val : JSON.stringify(val, null, 2));
}

function renderDetailPane() {
  const pane = $('detail-pane');
  const filtered = getFilteredItems();
  const idx = filtered.findIndex((it) => it.id === state.selectedId);
  const item = idx >= 0 ? filtered[idx] : null;

  if (!item) {
    pane.innerHTML =
      '<div class="empty-state">Wähle links einen Prüfpunkt aus oder passe die Filter an.</div>';
    return;
  }

  const dec = getDecision(item.id);
  const buttons = getItemDecisionButtons(item);
  const rec = item.recommendation || {};
  const recActionLabel = ACTION_LABELS[rec.action] || rec.action || 'Keine Angabe';
  const confLabel = CONFIDENCE_LABELS[rec.confidence] || rec.confidence || '–';

  const autoFixHtml =
    item.status === 'auto_fixed' && item.autoFix
      ? `
      <div class="autofix-banner">
        <div class="autofix-banner-head">
          <span>Auto-Fix bereits angewendet</span>
          ${item.autoFix.commit ? `<code>${esc(item.autoFix.commit)}</code>` : ''}
        </div>
        ${item.autoFix.description ? `<p class="autofix-desc">${esc(item.autoFix.description)}</p>` : ''}
        <div class="diff-grid">
          <div class="diff-box is-autofix-before">
            <div class="diff-box-head">Vor Auto-Fix</div>
            <pre class="diff-box-body">${renderDiffText(item.autoFix.beforeValue, '(kein Vorher-Wert hinterlegt)')}</pre>
          </div>
          <div class="diff-box is-autofix-after">
            <div class="diff-box-head">Nach Auto-Fix</div>
            <pre class="diff-box-body">${renderDiffText(item.autoFix.afterValue, '(kein Nachher-Wert hinterlegt)')}</pre>
          </div>
        </div>
      </div>`
      : '';

  const sourcesHtml =
    Array.isArray(item.sources) && item.sources.length > 0
      ? `<ul class="sources-list">${item.sources
          .map((s) => {
            const href = safeHref(s?.url);
            const label = esc(s?.label || s?.url || 'Quelle');
            return href
              ? `<li><a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${label}</a> <span class="muted">(${esc(href)})</span></li>`
              : `<li>${label}</li>`;
          })
          .join('')}</ul>`
      : '';

  pane.innerHTML = `
    <div class="detail-nav">
      <div class="detail-badges">
        <span class="badge sev-${esc(item.severity)}">${esc(SEVERITY_LABELS[item.severity] || item.severity)}</span>
        <span class="badge badge-neutral">${esc(item.category)}</span>
        <span class="badge badge-neutral">${esc(item.entityType)}</span>
        ${item.status === 'auto_fixed' ? '<span class="badge badge-autofix">Auto-Fix angewendet</span>' : ''}
        ${dec?.action ? `<span class="badge badge-dec-${esc(dec.action)}">Entschieden: ${esc(ACTION_LABELS[dec.action] || dec.action)}</span>` : ''}
      </div>
      <div style="display:flex;align-items:center;gap:6px;">
        <span class="muted" style="font-size:12px;">${idx + 1} / ${filtered.length}</span>
        <button type="button" class="btn btn-secondary btn-sm" id="btn-prev-item" ${idx <= 0 ? 'disabled' : ''}>← Zurück (k)</button>
        <button type="button" class="btn btn-secondary btn-sm" id="btn-next-item" ${idx >= filtered.length - 1 ? 'disabled' : ''}>Weiter (j) →</button>
      </div>
    </div>

    <h2 class="detail-title">${esc(item.entityTitle || item.entitySlug)}</h2>
    <p class="detail-summary">${esc(item.summary)}</p>

    <div class="meta-strip">
      <span class="meta-chip"><strong>ID</strong> <code>${esc(item.id)}</code></span>
      ${item.newFile ? `<span class="meta-chip"><strong>Neu</strong> <code>${esc(item.newFile)}</code></span>` : ''}
      ${item.oldFile ? `<span class="meta-chip"><strong>Alt</strong> <code>${esc(item.oldFile)}</code></span>` : ''}
      ${item.field ? `<span class="meta-chip"><strong>Feld</strong> <code>${esc(item.field)}</code></span>` : ''}
      ${item.sourcePart ? `<span class="meta-chip"><strong>Part</strong> <code>${esc(item.sourcePart)}</code></span>` : ''}
    </div>

    ${autoFixHtml}

    <div class="section-block">
      <h3 class="section-heading">Vergleich: Alte Website vs. Neue Website</h3>
      <div class="diff-grid">
        <div class="diff-box">
          <div class="diff-box-head">Alte Website (<code>codeforka</code>)</div>
          <pre class="diff-box-body">${renderDiffText(item.oldVersion, 'Auf der alten Website nicht vorhanden')}</pre>
        </div>
        <div class="diff-box">
          <div class="diff-box-head">Neue Website (<code>oklab-home</code>)</div>
          <pre class="diff-box-body">${renderDiffText(item.newVersion, 'Auf der neuen Website entfernt / fehlend')}</pre>
        </div>
      </div>
    </div>

    <div class="section-block">
      <h3 class="section-heading">Kontext &amp; Web-Recherche</h3>
      <div class="context-box">${esc(item.context || 'Kein zusätzlicher Kontext hinterlegt.')}</div>
      ${sourcesHtml}
    </div>

    <div class="section-block">
      <h3 class="section-heading">KI-Empfehlung</h3>
      <div class="rec-box">
        <div class="rec-head">
          <div class="rec-meta">
            <strong>${esc(recActionLabel)}</strong>
            <span class="badge badge-neutral">Konfidenz: ${esc(confLabel)}</span>
            ${item.autoFixCandidate ? '<span class="badge badge-autofix">Auto-Fix-Kandidat</span>' : ''}
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="btn-apply-rec">Empfehlung übernehmen</button>
        </div>
        <p class="rec-reason">${esc(rec.reason || 'Keine Begründung angegeben.')}</p>
        ${item.autoFixProposal ? `<p class="rec-proposal"><strong>Konkreter Vorschlag:</strong> ${esc(item.autoFixProposal)}</p>` : ''}
      </div>
    </div>

    <div class="decision-box">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
        <h3 class="section-heading" style="margin:0;">Deine Entscheidung</h3>
        ${dec?.action ? '<button type="button" class="btn btn-ghost btn-sm" id="btn-clear-decision">Entscheidung zurücksetzen</button>' : ''}
      </div>
      <div class="decision-buttons">
        ${buttons
          .map((b) => {
            const active = dec?.action === b.action && !b.isRecShortcut;
            return `<button type="button" class="dec-btn ${active ? 'is-active' : ''}" data-action="${esc(b.action)}" data-shortcut="${b.key}">
              <kbd>${b.key}</kbd> ${esc(b.label)}
            </button>`;
          })
          .join('')}
      </div>
      <div class="comment-wrap">
        <label for="detail-comment">
          <span>Freitext-Kommentar / Merge-Anweisung</span>
          <span class="muted">Speichert automatisch</span>
        </label>
        <textarea id="detail-comment" placeholder="Optionale Anweisung für Merge, Umformulierung oder Sonderwünsche …">${esc(dec?.comment || '')}</textarea>
        <p class="comment-hint">Items mit Kommentar werden nicht blind überschrieben, sondern sauber ins <code>ai-apply-briefing.md</code> übernommen.</p>
      </div>
    </div>
  `;

  $('btn-prev-item')?.addEventListener('click', () => moveSelection(-1));
  $('btn-next-item')?.addEventListener('click', () => moveSelection(1));
  $('btn-apply-rec')?.addEventListener('click', () => {
    setItemDecision(item.id, getRecommendedDecisionAction(item));
  });
  $('btn-clear-decision')?.addEventListener('click', () => clearItemDecision(item.id));

  pane.querySelectorAll('.dec-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.action;
      setItemDecision(item.id, action, { focusComment: action === 'custom' });
    });
  });

  const ta = $('detail-comment');
  ta?.addEventListener('input', () => {
    const val = ta.value;
    const prev = state.decisions[item.id] || {};
    if (!val.trim() && !prev.action) {
      delete state.decisions[item.id];
    } else {
      state.decisions[item.id] = {
        action: prev.action || 'custom',
        comment: val,
        decidedAt: prev.decidedAt || new Date().toISOString(),
      };
    }
    scheduleSave(false);
    renderHeaderMetrics();
  });
}

function moveSelection(delta) {
  const filtered = getFilteredItems();
  if (filtered.length === 0) return;
  const curIdx = filtered.findIndex((it) => it.id === state.selectedId);
  const nextIdx = Math.max(0, Math.min(filtered.length - 1, curIdx + delta));
  state.selectedId = filtered[nextIdx].id;
  renderItemList();
  renderDetailPane();
  const activeEl = $('item-list').querySelector('.list-item.is-selected');
  activeEl?.scrollIntoView({ block: 'nearest' });
}

function renderCleanNotes() {
  const notes = state.report?.unchangedOrCleanNotes || [];
  const q = state.cleanFilter.search.trim().toLowerCase();
  const part = state.cleanFilter.part;

  const filtered = notes.filter((n) => {
    if (part !== 'all' && n.part !== part) return false;
    if (q) {
      const hay =
        `${n.entity} ${n.newFile || ''} ${n.oldFile || ''} ${n.note} ${n.part}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const tbody = $('clean-table-body');
  if (filtered.length === 0) {
    tbody.innerHTML =
      '<tr><td colspan="5" class="muted" style="text-align:center;padding:24px;">Keine passenden Einträge gefunden.</td></tr>';
    return;
  }

  tbody.innerHTML = filtered
    .map(
      (n) => `
      <tr>
        <td><strong>${esc(n.entity)}</strong></td>
        <td><code>${esc(n.newFile || '–')}</code></td>
        <td><code>${esc(n.oldFile || '–')}</code></td>
        <td>${esc(n.note)}</td>
        <td><span class="badge badge-neutral">${esc(n.part)}</span></td>
      </tr>`
    )
    .join('');
}

function renderCoverage() {
  const cov = state.report?.coverage;
  const sum = state.report?.summary;
  if (!cov || !sum) return;

  const missingBlock = (list, label) =>
    list.length === 0
      ? `<p style="color:var(--ok);font-weight:600;margin:8px 0 0;">Alle ${label} sind vollständig geprüft (0 fehlend).</p>`
      : `<p style="color:var(--warn);font-weight:600;margin:8px 0 0;">Noch fehlend (${list.length}):</p>
         <ul class="missing-list">${list.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>`;

  const breakdownTable = (obj, labelMap = {}) => `
    <table class="data-table">
      <tbody>
        ${Object.entries(obj)
          .sort((a, b) => b[1] - a[1])
          .map(
            ([k, v]) =>
              `<tr><td>${esc(labelMap[k] || k)}</td><td style="text-align:right;font-weight:700;">${v}</td></tr>`
          )
          .join('')}
      </tbody>
    </table>`;

  $('coverage-content').innerHTML = `
    <div class="panel">
      <h3 class="section-heading">Neue Website (<code>src/content/**</code>)</h3>
      <div class="cov-big">${cov.newFiles.covered} / ${cov.newFiles.total} <span class="muted">(${cov.newFiles.percent} %)</span></div>
      <div class="progress-track"><div class="progress-fill" style="width:${cov.newFiles.percent}%"></div></div>
      ${missingBlock(cov.newFiles.missing, 'neuen Dateien')}
    </div>

    <div class="panel">
      <h3 class="section-heading">Alte Website DE (<code>../codeforka/content/de/**</code>)</h3>
      <div class="cov-big">${cov.oldDeFiles.covered} / ${cov.oldDeFiles.total} <span class="muted">(${cov.oldDeFiles.percent} %)</span></div>
      <div class="progress-track"><div class="progress-fill" style="width:${cov.oldDeFiles.percent}%"></div></div>
      ${missingBlock(cov.oldDeFiles.missing, 'alten deutschen Dateien')}
    </div>

    <div class="panel">
      <h3 class="section-heading">Technische Integrität &amp; Audit-Parts</h3>
      <table class="data-table">
        <tbody>
          <tr><td>Geladene Audit-Parts</td><td style="text-align:right;"><code>${esc(cov.partsLoaded.join(', '))}</code></td></tr>
          <tr><td>Prüfpunkte gesamt</td><td style="text-align:right;font-weight:700;">${sum.totalItems}</td></tr>
          <tr><td>Geprüft &amp; Unauffällig</td><td style="text-align:right;font-weight:700;">${sum.unchangedOrCleanCount}</td></tr>
          <tr><td>Auto-Fixes angewendet</td><td style="text-align:right;font-weight:700;">${sum.autoFixedCount}</td></tr>
          <tr><td>Defekte Links (Link-Check gesamt / ergänzt)</td><td style="text-align:right;font-weight:700;">${sum.brokenLinksTotal} / ${sum.brokenLinksAddedFromCheck}</td></tr>
          <tr><td>Defekte interne Referenzen (Manifest)</td><td style="text-align:right;font-weight:700;">${cov.brokenRefs}</td></tr>
          <tr><td>Fehlende lokale Assets (Manifest)</td><td style="text-align:right;font-weight:700;">${cov.missingAssets}</td></tr>
          <tr><td>Alte englische Dateien (<code>content/en</code>)</td><td style="text-align:right;font-weight:700;">${cov.oldEnFilesCount}</td></tr>
        </tbody>
      </table>
    </div>

    <div class="panel">
      <h3 class="section-heading">Nach Kategorie</h3>
      ${breakdownTable(sum.byCategory)}
    </div>

    <div class="panel">
      <h3 class="section-heading">Nach Severity</h3>
      ${breakdownTable(sum.bySeverity, SEVERITY_LABELS)}
    </div>

    <div class="panel">
      <h3 class="section-heading">Nach Empfehlung</h3>
      ${breakdownTable(sum.byRecommendation, ACTION_LABELS)}
    </div>
  `;
}

function switchTab(tabName) {
  state.activeTab = tabName;
  document.querySelectorAll('.tab').forEach((btn) => {
    const active = btn.dataset.tab === tabName;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
  });
  $('view-items').hidden = tabName !== 'items';
  $('view-clean').hidden = tabName !== 'clean';
  $('view-coverage').hidden = tabName !== 'coverage';

  if (tabName === 'clean') renderCleanNotes();
  if (tabName === 'coverage') renderCoverage();
}

function downloadBlob(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

async function exportBriefing() {
  const btn = $('btn-export-briefing');
  btn.disabled = true;
  try {
    const res = await fetch('/api/export-briefing', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ decisions: state.decisions }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    state.lastBriefing = data;
    $('modal-path').textContent = `Gespeichert unter: ${data.path}`;
    $('modal-stats').innerHTML = `
      <span class="kpi-pill is-ok">${data.stats.deterministicCount} deterministisch</span>
      <span class="kpi-pill is-warn">${data.stats.aiBriefingCount} KI-Aufträge / Kommentare</span>
      <span class="kpi-pill">${data.stats.keptCount} behalten</span>
      <span class="kpi-pill">${data.stats.undecidedCount} noch offen</span>
    `;
    $('modal-markdown').textContent = data.markdown;
    $('briefing-modal').hidden = false;
  } catch (err) {
    showError(`Export fehlgeschlagen: ${err.message}`);
  } finally {
    btn.disabled = false;
  }
}

function showError(msg) {
  const el = $('error-banner');
  el.textContent = msg;
  el.hidden = false;
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  $('btn-theme').textContent = theme === 'dark' ? 'Hell' : 'Dunkel';
  try {
    localStorage.setItem('audit-theme', theme);
  } catch {
    // ignore storage errors
  }
}

function bindEvents() {
  document.querySelectorAll('.tab').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  $('item-list').addEventListener('click', (e) => {
    const row = e.target.closest('.list-item');
    if (!row) return;
    state.selectedId = row.dataset.id;
    renderItemList();
    renderDetailPane();
  });

  const onFilterChange = () => {
    state.filters.search = $('filter-search').value;
    state.filters.category = $('filter-category').value;
    state.filters.entityType = $('filter-entity').value;
    state.filters.severity = $('filter-severity').value;
    state.filters.status = $('filter-status').value;
    state.filters.recommendation = $('filter-rec').value;
    renderItemList();
    renderDetailPane();
  };

  [
    'filter-search',
    'filter-category',
    'filter-entity',
    'filter-severity',
    'filter-status',
    'filter-rec',
  ].forEach((id) => $(id).addEventListener('input', onFilterChange));

  document.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.groupMode = btn.dataset.group;
      document
        .querySelectorAll('.seg-btn')
        .forEach((b) => b.classList.toggle('is-active', b === btn));
      renderItemList();
    });
  });

  $('btn-reset-filters').addEventListener('click', () => {
    state.filters = {
      search: '',
      category: 'all',
      entityType: 'all',
      severity: 'all',
      status: 'all',
      recommendation: 'all',
    };
    $('filter-search').value = '';
    $('filter-category').value = 'all';
    $('filter-entity').value = 'all';
    $('filter-severity').value = 'all';
    $('filter-status').value = 'all';
    $('filter-rec').value = 'all';
    renderItemList();
    renderDetailPane();
  });

  $('btn-bulk-high-conf').addEventListener('click', () => {
    const eligible = getFilteredItems().filter(
      (it) =>
        !isDecided(it.id) &&
        (it.recommendation?.confidence === 'high' || it.status === 'auto_fixed')
    );
    if (eligible.length === 0) return;
    const ok = window.confirm(
      `Sollen für ${eligible.length} unentschiedene High-Confidence-Einträge im aktuellen Filter die jeweiligen Empfehlungen übernommen werden?`
    );
    if (!ok) return;
    const now = new Date().toISOString();
    for (const it of eligible) {
      state.decisions[it.id] = {
        action: getRecommendedDecisionAction(it),
        comment: state.decisions[it.id]?.comment || '',
        decidedAt: now,
      };
    }
    scheduleSave(true);
    renderHeaderMetrics();
    renderItemList();
    renderDetailPane();
  });

  $('clean-search').addEventListener('input', (e) => {
    state.cleanFilter.search = e.target.value;
    renderCleanNotes();
  });
  $('clean-part-filter').addEventListener('change', (e) => {
    state.cleanFilter.part = e.target.value;
    renderCleanNotes();
  });

  $('btn-export-briefing').addEventListener('click', exportBriefing);
  $('btn-download-decisions').addEventListener('click', () => {
    const payload = {
      updatedAt: state.updatedAt || new Date().toISOString(),
      decisions: state.decisions,
    };
    downloadBlob(
      'decisions.json',
      JSON.stringify(payload, null, 2) + '\n',
      'application/json;charset=utf-8'
    );
  });

  $('btn-close-modal').addEventListener('click', () => {
    $('briefing-modal').hidden = true;
  });
  $('briefing-modal').addEventListener('click', (e) => {
    if (e.target === $('briefing-modal')) $('briefing-modal').hidden = true;
  });
  $('btn-copy-briefing').addEventListener('click', async () => {
    if (!state.lastBriefing) return;
    try {
      await navigator.clipboard.writeText(state.lastBriefing.markdown);
      $('btn-copy-briefing').textContent = 'Kopiert!';
      setTimeout(() => ($('btn-copy-briefing').textContent = 'Markdown kopieren'), 1500);
    } catch {
      // fallback ignored
    }
  });
  $('btn-download-briefing').addEventListener('click', () => {
    if (!state.lastBriefing) return;
    downloadBlob(
      'ai-apply-briefing.md',
      state.lastBriefing.markdown,
      'text/markdown;charset=utf-8'
    );
  });

  $('btn-theme').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!$('briefing-modal').hidden) {
        $('briefing-modal').hidden = true;
        return;
      }
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        document.activeElement.blur();
      }
      return;
    }

    const tag = document.activeElement?.tagName;
    if (
      tag === 'INPUT' ||
      tag === 'TEXTAREA' ||
      tag === 'SELECT' ||
      e.metaKey ||
      e.ctrlKey ||
      e.altKey
    ) {
      return;
    }

    if (e.key === '/') {
      e.preventDefault();
      switchTab('items');
      $('filter-search').focus();
      return;
    }

    if (state.activeTab !== 'items' || !$('briefing-modal').hidden) return;

    if (e.key === 'j' || e.key === 'ArrowDown') {
      e.preventDefault();
      moveSelection(1);
    } else if (e.key === 'k' || e.key === 'ArrowUp') {
      e.preventDefault();
      moveSelection(-1);
    } else if (/^[1-5]$/.test(e.key) && state.selectedId) {
      const btn = $('detail-pane').querySelector(`.dec-btn[data-shortcut="${e.key}"]`);
      if (btn) {
        e.preventDefault();
        btn.click();
      }
    }
  });
}

async function init() {
  try {
    const savedTheme = localStorage.getItem('audit-theme');
    applyTheme(savedTheme === 'dark' ? 'dark' : 'light');
  } catch {
    applyTheme('light');
  }

  bindEvents();

  try {
    const [repRes, decRes] = await Promise.all([fetch('/api/report'), fetch('/api/decisions')]);
    const report = await repRes.json();
    if (!repRes.ok) throw new Error(report.error || `Report-Fehler (${repRes.status})`);
    const decData = await decRes.json();
    state.report = report;
    state.decisions = decData.decisions || {};
    state.updatedAt = decData.updatedAt || null;

    if (state.updatedAt) {
      setSaveStatus('saved', `Stand ${new Date(state.updatedAt).toLocaleTimeString('de-DE')}`);
    }

    populateFilterOptions();
    renderHeaderMetrics();
    renderItemList();
    renderDetailPane();
  } catch (err) {
    showError(err.message);
  }
}

init();
