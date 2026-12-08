import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const MANIFEST_PATH = path.join(ROOT, 'tools/audit/parts/manifest.json');
const OUT_PATH = path.join(ROOT, 'tools/audit/parts/link-check.json');

const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
const urls = manifest.externalUrls;

const CONCURRENCY = 12;
const TIMEOUT_MS = 10000;

async function checkOne(entry) {
  const { url, files } = entry;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    let res = await fetch(url, {
      method: 'HEAD',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; OKLabKarlsruheAudit/1.0)',
        Accept: '*/*',
      },
    });
    if (res.status === 405 || res.status === 403 || res.status === 400 || res.status >= 500) {
      res = await fetch(url, {
        method: 'GET',
        redirect: 'follow',
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; OKLabKarlsruheAudit/1.0)',
          Accept: 'text/html,application/json,*/*',
        },
      });
    }
    clearTimeout(timer);
    return {
      url,
      files,
      ok: res.status >= 200 && res.status < 400,
      status: res.status,
      finalUrl: res.url !== url ? res.url : undefined,
    };
  } catch (err) {
    clearTimeout(timer);
    return {
      url,
      files,
      ok: false,
      status: 0,
      error: err.name === 'AbortError' ? 'TIMEOUT' : err.cause?.code || err.message,
    };
  }
}

const results = [];
let idx = 0;
async function worker() {
  while (idx < urls.length) {
    const i = idx++;
    results[i] = await checkOne(urls[i]);
  }
}

await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

const broken = results.filter((r) => !r.ok);
const redirected = results.filter(
  (r) => r.ok && r.finalUrl && r.finalUrl.replace(/\/$/, '') !== r.url.replace(/\/$/, '')
);

const output = {
  checkedAt: new Date().toISOString(),
  total: results.length,
  okCount: results.length - broken.length,
  brokenCount: broken.length,
  redirectedCount: redirected.length,
  broken,
  redirected,
  all: results,
};

fs.writeFileSync(OUT_PATH, JSON.stringify(output, null, 2), 'utf8');
console.log(
  `Checked ${results.length} URLs: ${output.okCount} OK, ${output.brokenCount} broken, ${output.redirectedCount} redirected.`
);
