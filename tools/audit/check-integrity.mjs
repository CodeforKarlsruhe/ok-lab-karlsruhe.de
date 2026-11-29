import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OLD_ROOT = path.resolve(ROOT, '../codeforka');
const CONTENT_DIR = path.join(ROOT, 'src/content');
const PUBLIC_DIR = path.join(ROOT, 'public');
const OUT_DIR = path.join(ROOT, 'tools/audit/parts');

fs.mkdirSync(OUT_DIR, { recursive: true });

function walk(dir, filterFn = () => true) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walk(full, filterFn));
    } else if (filterFn(full)) {
      results.push(full);
    }
  }
  return results.sort();
}

function rel(full, base = ROOT) {
  return path.relative(base, full).replace(/\\/g, '/');
}

// Simple YAML frontmatter parser for Astro/Keystatic markdown files
function parseFrontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return { fmRaw: '', body: text };
  return { fmRaw: m[1], body: text.slice(m[0].length) };
}

function extractUrls(str) {
  const urls = new Set();
  const re = /https?:\/\/[^\s"'<>)\]]+/g;
  let m;
  while ((m = re.exec(str)) !== null) {
    let u = m[0].replace(/[.,;:!?]+$/, '');
    // Strip trailing unmatched )
    while (u.endsWith(')') && (u.match(/\(/g) || []).length < (u.match(/\)/g) || []).length) {
      u = u.slice(0, -1);
    }
    urls.add(u);
  }
  return [...urls];
}

function extractLocalAssets(str) {
  const assets = new Set();
  const re = /\/assets\/[^\s"'<>)\]]+/g;
  let m;
  while ((m = re.exec(str)) !== null) {
    assets.add(m[0].replace(/[.,;:!?]+$/, ''));
  }
  return [...assets];
}

// Build collection ID sets
const collections = {};
const allNewFiles = [];
for (const dirEntry of fs.readdirSync(CONTENT_DIR, { withFileTypes: true })) {
  if (!dirEntry.isDirectory()) continue;
  const col = dirEntry.name;
  const files = walk(path.join(CONTENT_DIR, col), (f) => /\.(md|json)$/.test(f));
  collections[col] = new Set();
  for (const f of files) {
    const r = rel(f);
    allNewFiles.push(r);
    const base = path.basename(f).replace(/\.(md|json)$/, '');
    collections[col].add(base);
  }
}

const allOldDeFiles = walk(path.join(OLD_ROOT, 'content/de')).map(
  (f) => '../codeforka/' + rel(f, OLD_ROOT)
);
const allOldEnFiles = walk(path.join(OLD_ROOT, 'content/en')).map(
  (f) => '../codeforka/' + rel(f, OLD_ROOT)
);

// Check references, images, and collect URLs
const brokenRefs = [];
const missingAssets = [];
const urlMap = new Map(); // url -> Set<file>

function addUrl(url, fileRel) {
  if (!urlMap.has(url)) urlMap.set(url, new Set());
  urlMap.get(url).add(fileRel);
}

function checkRefList(arr, targetCol, fileRel, fieldName) {
  if (!Array.isArray(arr)) return;
  for (const id of arr) {
    if (typeof id === 'string' && id && !collections[targetCol]?.has(id)) {
      brokenRefs.push({
        file: fileRel,
        field: fieldName,
        targetCollection: targetCol,
        missingId: id,
      });
    }
  }
}

function checkRefSingle(val, targetCol, fileRel, fieldName) {
  if (typeof val === 'string' && val && !collections[targetCol]?.has(val)) {
    brokenRefs.push({
      file: fileRel,
      field: fieldName,
      targetCollection: targetCol,
      missingId: val,
    });
  }
}

// Parse simple YAML array/scalar fields for ref checking in .md frontmatter
function parseSimpleYamlRefs(fmRaw) {
  const lines = fmRaw.split(/\r?\n/);
  const result = {};
  let currentKey = null;
  for (const line of lines) {
    const keyMatch = line.match(/^([a-zA-Z0-9_]+):\s*(.*)$/);
    if (keyMatch) {
      const [, key, rest] = keyMatch;
      const trimmed = rest.trim();
      if (trimmed === '[]') {
        result[key] = [];
        currentKey = null;
      } else if (trimmed === '' || trimmed === 'null') {
        result[key] = trimmed === 'null' ? null : [];
        currentKey = trimmed === '' ? key : null;
      } else {
        result[key] = trimmed.replace(/^['"]|['"]$/g, '');
        currentKey = null;
      }
    } else if (currentKey && /^\s+-\s+(.+)$/.test(line)) {
      const val = line
        .match(/^\s+-\s+(.+)$/)[1]
        .trim()
        .replace(/^['"]|['"]$/g, '');
      if (!Array.isArray(result[currentKey])) result[currentKey] = [];
      if (!val.includes(':')) {
        result[currentKey].push(val);
      }
    } else if (!/^\s/.test(line)) {
      currentKey = null;
    }
  }
  return result;
}

for (const fileRel of allNewFiles) {
  const full = path.join(ROOT, fileRel);
  const raw = fs.readFileSync(full, 'utf8');
  const col = fileRel.split('/')[2];

  // Collect URLs
  for (const u of extractUrls(raw)) {
    // skip schema/w3c/svg namespace URLs
    if (u.startsWith('http://www.w3.org/')) continue;
    addUrl(u, fileRel);
  }

  // Check local assets
  for (const asset of extractLocalAssets(raw)) {
    const decoded = decodeURIComponent(asset);
    const target = path.join(PUBLIC_DIR, decoded);
    if (!fs.existsSync(target)) {
      missingAssets.push({ file: fileRel, asset });
    }
  }

  // Check refs
  if (fileRel.endsWith('.json')) {
    try {
      const data = JSON.parse(raw);
      if (col === 'datasets') {
        checkRefList(data.publisherIds, 'organizations', fileRel, 'publisherIds');
        checkRefList(data.personIds, 'persons', fileRel, 'personIds');
        checkRefList(data.formats, 'data-formats', fileRel, 'formats');
        checkRefSingle(data.portalId, 'portale', fileRel, 'portalId');
      } else if (col === 'tools') {
        checkRefSingle(data.icon, 'icons', fileRel, 'icon');
      } else if (fileRel === 'src/content/pages/home.json') {
        checkRefSingle(
          data.meetupBanner?.highlightEvent,
          'events',
          fileRel,
          'meetupBanner.highlightEvent'
        );
        checkRefList(data.featuredProjects, 'projects', fileRel, 'featuredProjects');
        for (const t of data.focusThemes || []) {
          checkRefSingle(t.icon, 'icons', fileRel, 'focusThemes.icon');
          checkRefList(t.projects, 'projects', fileRel, 'focusThemes.projects');
        }
      } else if (fileRel === 'src/content/pages/about.json') {
        for (const p of data.principles || []) {
          checkRefSingle(p.icon, 'icons', fileRel, 'principles.icon');
        }
      } else if (fileRel === 'src/content/settings/footer.json') {
        for (const l of data.brand?.links || []) {
          checkRefSingle(l.icon, 'icons', fileRel, 'brand.links.icon');
        }
      }
    } catch (err) {
      brokenRefs.push({ file: fileRel, field: 'JSON_PARSE', missingId: err.message });
    }
  } else if (fileRel.endsWith('.md')) {
    const { fmRaw } = parseFrontmatter(raw);
    const fm = parseSimpleYamlRefs(fmRaw);
    if (col === 'projects') {
      checkRefList(fm.personIds, 'persons', fileRel, 'personIds');
      checkRefList(fm.organizationIds, 'organizations', fileRel, 'organizationIds');
      checkRefList(fm.datasetIds, 'datasets', fileRel, 'datasetIds');
      checkRefList(fm.relatedProjectIds, 'projects', fileRel, 'relatedProjectIds');
    } else if (col === 'events') {
      checkRefSingle(fm.series, 'event-series', fileRel, 'series');
      checkRefList(fm.personIds, 'persons', fileRel, 'personIds');
      checkRefList(fm.organizationIds, 'organizations', fileRel, 'organizationIds');
      checkRefList(fm.projectIds, 'projects', fileRel, 'projectIds');
      checkRefList(fm.datasetIds, 'datasets', fileRel, 'datasetIds');
    } else if (col === 'blog') {
      checkRefSingle(fm.authorId, 'persons', fileRel, 'authorId');
      checkRefList(fm.projectIds, 'projects', fileRel, 'projectIds');
      checkRefList(fm.eventIds, 'events', fileRel, 'eventIds');
      checkRefList(fm.datasetIds, 'datasets', fileRel, 'datasetIds');
    } else if (col === 'protocols') {
      checkRefSingle(fm.eventId, 'events', fileRel, 'eventId');
      checkRefList(fm.attendeeIds, 'persons', fileRel, 'attendeeIds');
      checkRefSingle(fm.facilitatorId, 'persons', fileRel, 'facilitatorId');
      checkRefSingle(fm.scribeId, 'persons', fileRel, 'scribeId');
      checkRefList(fm.linkedProjectIds, 'projects', fileRel, 'linkedProjectIds');
    }
  }
}

const manifest = {
  generatedAt: new Date().toISOString(),
  counts: {
    newFiles: allNewFiles.length,
    oldDeFiles: allOldDeFiles.length,
    oldEnFiles: allOldEnFiles.length,
    uniqueExternalUrls: urlMap.size,
    brokenRefs: brokenRefs.length,
    missingAssets: missingAssets.length,
  },
  collections: Object.fromEntries(Object.entries(collections).map(([k, v]) => [k, [...v].sort()])),
  allNewFiles,
  allOldDeFiles,
  allOldEnFiles,
  brokenRefs,
  missingAssets,
  externalUrls: [...urlMap.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([url, files]) => ({ url, files: [...files].sort() })),
};

fs.writeFileSync(path.join(OUT_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');

console.log('Manifest written to tools/audit/parts/manifest.json');
console.log(JSON.stringify(manifest.counts, null, 2));
if (brokenRefs.length) console.log('Broken refs:', brokenRefs);
if (missingAssets.length) console.log('Missing assets:', missingAssets);
