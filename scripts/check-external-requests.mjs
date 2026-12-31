import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ALLOWED_HOSTS = new Set(['ok-lab-karlsruhe.de', 'www.ok-lab-karlsruhe.de']);

const REQUEST_LINK_RELS = new Set([
  'stylesheet',
  'preload',
  'modulepreload',
  'prefetch',
  'preconnect',
  'dns-prefetch',
  'icon',
  'apple-touch-icon',
  'manifest',
]);

function isExternalUrl(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed || !/^(?:https?:)?\/\//i.test(trimmed)) return false;
  try {
    const url = new URL(trimmed.startsWith('//') ? `https:${trimmed}` : trimmed);
    return !ALLOWED_HOSTS.has(url.hostname.toLowerCase());
  } catch {
    return false;
  }
}

function getAttr(attrs, name) {
  const re = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'=<>\`]+))`, 'i');
  const match = attrs.match(re);
  if (!match) return null;
  return (match[1] ?? match[2] ?? match[3] ?? '').replace(/&amp;/g, '&').trim();
}

export function findExternalCssRequests(css) {
  const stripped = String(css || '').replace(/\/\*[\s\S]*?\*\//g, '');
  const findings = [];
  const seen = new Set();

  const record = (kind, url) => {
    const clean = url.trim();
    if (!isExternalUrl(clean)) return;
    const key = `${kind}:${clean}`;
    if (seen.has(key)) return;
    seen.add(key);
    findings.push({ kind, url: clean });
  };

  for (const match of stripped.matchAll(
    /@import\s+(?:url\(\s*)?(?:"([^"]+)"|'([^']+)'|([^"'\s);]+))/gi
  )) {
    record('css@import', match[1] ?? match[2] ?? match[3] ?? '');
  }

  for (const match of stripped.matchAll(/url\(\s*(?:"([^"]+)"|'([^']+)'|([^"'\s)]+))\s*\)/gi)) {
    record('css-url', match[1] ?? match[2] ?? match[3] ?? '');
  }

  return findings;
}

export function findExternalHtmlRequests(html) {
  const findings = [];
  const seen = new Set();

  const record = (kind, url) => {
    const clean = String(url || '').trim();
    if (!isExternalUrl(clean)) return;
    const key = `${kind}:${clean}`;
    if (seen.has(key)) return;
    seen.add(key);
    findings.push({ kind, url: clean });
  };

  let sanitized = String(html || '').replace(/<!--[\s\S]*?-->/g, '');

  // Scan <style> blocks and remove their bodies before tag scanning.
  sanitized = sanitized.replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, (_, css) => {
    for (const f of findExternalCssRequests(css)) {
      record(f.kind, f.url);
    }
    return '';
  });

  // Preserve <script> opening attributes (to catch src="...") while ignoring script bodies / JSON-LD.
  sanitized = sanitized.replace(/<script\b([^>]*)>[\s\S]*?<\/script>/gi, '<script$1></script>');

  for (const match of sanitized.matchAll(/<([a-z][a-z0-9-]*)\b([^>]*)>/gi)) {
    const tag = match[1].toLowerCase();
    const attrs = match[2] || '';

    if (
      tag === 'script' ||
      tag === 'iframe' ||
      tag === 'video' ||
      tag === 'audio' ||
      tag === 'source' ||
      tag === 'track' ||
      tag === 'embed'
    ) {
      const src = getAttr(attrs, 'src');
      if (src) record(`${tag}[src]`, src);
    }

    if (tag === 'img') {
      const src = getAttr(attrs, 'src');
      if (src) record('img[src]', src);
      const srcset = getAttr(attrs, 'srcset');
      if (srcset) {
        for (const candidate of srcset.split(',')) {
          const url = candidate.trim().split(/\s+/)[0];
          if (url) record('img[srcset]', url);
        }
      }
    }

    if (tag === 'video') {
      const poster = getAttr(attrs, 'poster');
      if (poster) record('video[poster]', poster);
    }

    if (tag === 'object') {
      const data = getAttr(attrs, 'data');
      if (data) record('object[data]', data);
    }

    if (tag === 'link') {
      const relRaw = getAttr(attrs, 'rel');
      const href = getAttr(attrs, 'href');
      if (relRaw && href) {
        const relTokens = relRaw.toLowerCase().split(/\s+/);
        const matchedRel = relTokens.find((t) => REQUEST_LINK_RELS.has(t));
        if (matchedRel) {
          record(`link[rel=${matchedRel}]`, href);
        }
      }
    }

    const styleAttr = getAttr(attrs, 'style');
    if (styleAttr) {
      for (const f of findExternalCssRequests(styleAttr)) {
        record(`style-attr:${f.kind}`, f.url);
      }
    }
  }

  return findings;
}

function walkFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, out);
    } else if (entry.isFile() && (entry.name.endsWith('.html') || entry.name.endsWith('.css'))) {
      out.push(full);
    }
  }
  return out;
}

export function scanDistForExternalRequests(distDir) {
  const resolved = path.resolve(distDir);
  if (!fs.existsSync(resolved)) {
    throw new Error(`Build directory not found: ${resolved}`);
  }

  const files = walkFiles(resolved);
  let htmlCount = 0;
  let cssCount = 0;
  const findings = [];

  for (const file of files) {
    const rel = path.relative(resolved, file).replace(/\\/g, '/');
    const content = fs.readFileSync(file, 'utf8');
    const hits = file.endsWith('.html')
      ? (htmlCount++, findExternalHtmlRequests(content))
      : (cssCount++, findExternalCssRequests(content));
    for (const hit of hits) {
      findings.push({ file: rel, ...hit });
    }
  }

  return { htmlCount, cssCount, findings };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const targetDir = process.argv[2] || 'dist';
  try {
    const { htmlCount, cssCount, findings } = scanDistForExternalRequests(targetDir);
    if (findings.length > 0) {
      console.error(`Externe Subresource-Requests gefunden (${findings.length}):`);
      for (const f of findings) {
        console.error(`  ${f.file} [${f.kind}] ${f.url}`);
      }
      process.exit(1);
    }
    console.log(
      `OK: ${htmlCount} HTML- und ${cssCount} CSS-Dateien in ${targetDir} geprüft — keine externen Subresource-Requests gefunden.`
    );
  } catch (err) {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  }
}
