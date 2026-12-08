import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateBriefingMarkdown, writeFileAtomic } from './apply.mjs';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.md': 'text/markdown; charset=utf-8',
};

const MAX_BODY_BYTES = 10 * 1024 * 1024;

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new Error('Request-Body zu groß'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

export function createAuditServer(options = {}) {
  const rootDir = options.rootDir || process.cwd();
  const auditDir = options.auditDir || path.join(rootDir, 'tools/audit');
  const webDir = options.webDir || path.join(auditDir, 'web');
  const reportPath = options.reportPath || path.join(auditDir, 'audit-report.json');
  const decisionsPath = options.decisionsPath || path.join(auditDir, 'decisions.json');
  const briefingPath = options.briefingPath || path.join(auditDir, 'ai-apply-briefing.md');

  function readDecisions() {
    if (!fs.existsSync(decisionsPath)) {
      return { updatedAt: null, decisions: {} };
    }
    try {
      const parsed = JSON.parse(fs.readFileSync(decisionsPath, 'utf8'));
      return {
        updatedAt: parsed.updatedAt || null,
        decisions: parsed.decisions && typeof parsed.decisions === 'object' ? parsed.decisions : {},
      };
    } catch {
      return { updatedAt: null, decisions: {} };
    }
  }

  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url || '/', 'http://127.0.0.1');
      const pathname = decodeURIComponent(url.pathname);

      if (pathname === '/api/report' && req.method === 'GET') {
        if (!fs.existsSync(reportPath)) {
          return sendJson(res, 404, {
            error:
              'audit-report.json fehlt. Bitte zuerst `node tools/audit/merge-report.mjs` ausführen.',
          });
        }
        const raw = fs.readFileSync(reportPath, 'utf8');
        res.writeHead(200, {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store',
        });
        return res.end(raw);
      }

      if (pathname === '/api/decisions' && req.method === 'GET') {
        return sendJson(res, 200, readDecisions());
      }

      if (pathname === '/api/decisions' && req.method === 'POST') {
        const raw = await readBody(req);
        let parsed;
        try {
          parsed = raw ? JSON.parse(raw) : {};
        } catch {
          return sendJson(res, 400, { error: 'Ungültiges JSON im Request-Body' });
        }
        if (!parsed || typeof parsed.decisions !== 'object' || Array.isArray(parsed.decisions)) {
          return sendJson(res, 400, { error: 'Feld `decisions` (Objekt) erforderlich' });
        }
        const payload = {
          updatedAt: new Date().toISOString(),
          decisions: parsed.decisions,
        };
        writeFileAtomic(decisionsPath, JSON.stringify(payload, null, 2) + '\n');
        return sendJson(res, 200, {
          ok: true,
          updatedAt: payload.updatedAt,
          count: Object.keys(payload.decisions).length,
        });
      }

      if (pathname === '/api/export-briefing' && req.method === 'POST') {
        if (!fs.existsSync(reportPath)) {
          return sendJson(res, 404, {
            error:
              'audit-report.json fehlt. Bitte zuerst `node tools/audit/merge-report.mjs` ausführen.',
          });
        }
        const raw = await readBody(req);
        let decisionsObj = readDecisions();
        if (raw.trim()) {
          try {
            const body = JSON.parse(raw);
            if (body && typeof body.decisions === 'object' && !Array.isArray(body.decisions)) {
              decisionsObj = {
                updatedAt: new Date().toISOString(),
                decisions: body.decisions,
              };
              writeFileAtomic(decisionsPath, JSON.stringify(decisionsObj, null, 2) + '\n');
            }
          } catch {
            return sendJson(res, 400, { error: 'Ungültiges JSON im Request-Body' });
          }
        }
        const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
        const { markdown, stats } = generateBriefingMarkdown(report, decisionsObj, { rootDir });
        writeFileAtomic(briefingPath, markdown);
        const relBriefing = path.relative(rootDir, briefingPath).replace(/\\/g, '/');
        return sendJson(res, 200, {
          ok: true,
          path: relBriefing,
          markdown,
          stats,
        });
      }

      if (pathname.startsWith('/api/')) {
        return sendJson(res, 404, { error: `Unbekannter Endpunkt: ${req.method} ${pathname}` });
      }

      if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
        return res.end('Method Not Allowed');
      }

      const relFile = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
      const fullPath = path.resolve(webDir, relFile);
      const relCheck = path.relative(webDir, fullPath);
      if (relCheck.startsWith('..') || path.isAbsolute(relCheck)) {
        res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
        return res.end('Forbidden');
      }

      if (!fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        return res.end('Not Found');
      }

      const ext = path.extname(fullPath).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
        'Cache-Control': 'no-cache',
      });
      if (req.method === 'HEAD') return res.end();
      fs.createReadStream(fullPath).pipe(res);
    } catch (err) {
      sendJson(res, 500, { error: err.message || 'Interner Serverfehler' });
    }
  });
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const port = Number(process.env.PORT) || 4399;
  const server = createAuditServer();
  server.listen(port, '127.0.0.1', () => {
    console.log(`OK Lab Content-Audit Review läuft auf http://127.0.0.1:${port}`);
  });
}
