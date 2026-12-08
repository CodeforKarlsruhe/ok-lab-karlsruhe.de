import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { applyDecisions, resolveSafeContentPath } from './apply.mjs';
import { mergeReport } from './merge-report.mjs';
import { createAuditServer } from './server.mjs';

function mkTempWorkspace() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'oklab-audit-test-'));
  fs.mkdirSync(path.join(dir, 'tools/audit/parts'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'src/content/projects'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'src/content/pages'), { recursive: true });
  return dir;
}

describe('audit tools', () => {
  it('resolveSafeContentPath blocks path traversal and paths outside src/content/', () => {
    const root = mkTempWorkspace();
    try {
      expect(resolveSafeContentPath(root, 'src/content/projects/demo.md').ok).toBe(true);
      expect(resolveSafeContentPath(root, 'src/content/../pages/index.astro').ok).toBe(false);
      expect(resolveSafeContentPath(root, '../codeforka/content/de/ueber.md').ok).toBe(false);
      expect(resolveSafeContentPath(root, 'package.json').ok).toBe(false);
      expect(resolveSafeContentPath(root, 'src/content').ok).toBe(false);
      expect(resolveSafeContentPath(root, 'src/content/projects/bad\0.md').ok).toBe(false);
      expect(resolveSafeContentPath(root, path.resolve(root, 'README.md')).ok).toBe(false);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('mergeReport deduplicates items, attaches & preserves all autofixes, adds missing broken links, and computes coverage', () => {
    const root = mkTempWorkspace();
    try {
      const partsDir = path.join(root, 'tools/audit/parts');

      fs.writeFileSync(
        path.join(partsDir, 'manifest.json'),
        JSON.stringify({
          generatedAt: '2026-11-29T10:00:00Z',
          counts: { newFiles: 3, oldDeFiles: 2, oldEnFiles: 1, brokenRefs: 0, missingAssets: 0 },
          allNewFiles: [
            'src/content/projects/a.md',
            'src/content/projects/b.md',
            'src/content/pages/about.json',
          ],
          allOldDeFiles: ['../codeforka/content/de/a.md', '../codeforka/content/de/missing.md'],
        })
      );

      fs.writeFileSync(
        path.join(partsDir, 'link-check.json'),
        JSON.stringify({
          checkedAt: '2026-11-29T10:05:00Z',
          broken: [
            {
              url: 'https://example.org/already-covered',
              files: ['src/content/projects/a.md'],
              status: 404,
            },
            {
              url: 'https://example.org/missed-broken',
              files: ['src/content/projects/b.md'],
              status: 404,
            },
          ],
        })
      );

      fs.writeFileSync(
        path.join(partsDir, 'part1.json'),
        JSON.stringify({
          part: 'part1',
          coveredNewFiles: ['src/content/projects/a.md', 'src/content/pages/about.json'],
          coveredOldFiles: ['../codeforka/content/de/a.md'],
          unchangedOrCleanNotes: [
            { entity: 'About', newFile: 'src/content/pages/about.json', oldFile: null, note: 'OK' },
          ],
          items: [
            {
              id: 'item-1',
              entityType: 'project',
              entitySlug: 'a',
              entityTitle: 'Projekt A',
              category: 'Link- / Bild- / Referenzfehler',
              severity: 'high',
              status: 'open',
              summary: 'Defekter Link https://example.org/already-covered',
              newFile: 'src/content/projects/a.md',
              oldFile: '../codeforka/content/de/a.md',
              recommendation: {
                action: 'restore_old',
                confidence: 'high',
                reason: 'Alt ist korrekt',
              },
            },
          ],
        })
      );

      fs.writeFileSync(
        path.join(partsDir, 'part2.json'),
        JSON.stringify({
          part: 'part2',
          coveredNewFiles: [],
          coveredOldFiles: [],
          unchangedOrCleanNotes: [],
          items: [
            {
              id: 'item-1',
              entityType: 'project',
              entitySlug: 'a-dup',
              entityTitle: 'Duplicate',
              category: 'Inhalt ergänzt',
              severity: 'low',
              summary: 'Duplicate',
            },
          ],
        })
      );

      fs.writeFileSync(
        path.join(partsDir, 'autofixes-applied.json'),
        JSON.stringify({
          appliedAt: '2026-11-29',
          fixes: [
            {
              itemId: 'item-1',
              file: 'src/content/projects/a.md',
              field: 'projectUrl',
              description: 'Link repariert',
              beforeValue: 'https://example.org/already-covered',
              afterValue: 'https://example.org/fixed',
              commit: 'abc1234',
            },
            {
              itemId: 'extra-fix-standalone',
              file: 'src/content/projects/a.md',
              field: 'body',
              description: 'Trailing-Backslash entfernt',
              beforeValue: 'Ende\\',
              afterValue: 'Ende',
            },
          ],
        })
      );

      const outPath = path.join(root, 'tools/audit/audit-report.json');
      const report = mergeReport({ rootDir: root, partsDir, outPath });

      expect(fs.existsSync(outPath)).toBe(true);
      expect(report.items).toHaveLength(3);
      expect(report.coverage.duplicateIdsSkipped).toEqual(['item-1']);
      expect(report.summary.autoFixedCount).toBe(2);
      expect(report.summary.brokenLinksAddedFromCheck).toBe(1);

      const item1 = report.items.find((i) => i.id === 'item-1');
      expect(item1.status).toBe('auto_fixed');
      expect(item1.autoFix.commit).toBe('abc1234');

      const standalone = report.items.find((i) => i.id === 'extra-fix-standalone');
      expect(standalone.status).toBe('auto_fixed');
      expect(standalone.sourcePart).toBe('autofixes-applied');
      expect(standalone.autoFix.afterValue).toBe('Ende');

      const addedLink = report.items.find((i) => i.sourcePart === 'link-check');
      expect(addedLink.newVersion).toBe('https://example.org/missed-broken');
      expect(addedLink.entityType).toBe('project');

      // Synthetic link-check item must NOT mark b.md as audited
      expect(report.coverage.newFiles.missing).toEqual(['src/content/projects/b.md']);
      expect(report.coverage.oldDeFiles.missing).toEqual(['../codeforka/content/de/missing.md']);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('applyDecisions supports dry-run, deterministic updates, revert_autofix, traversal guard, and AI briefing', () => {
    const root = mkTempWorkspace();
    try {
      const delFile = path.join(root, 'src/content/projects/dummy.md');
      const mdFile = path.join(root, 'src/content/projects/demo.md');
      const jsonFile = path.join(root, 'src/content/pages/about.json');
      const outsideFile = path.join(root, 'outside.txt');

      fs.writeFileSync(delFile, '---\ntitle: Dummy\n---\n');
      fs.writeFileSync(
        mdFile,
        '---\ntitle: Demo\nprojectUrl: https://twitter.com/wrong\n---\nHallo Einwohlerzahlen und FIXED_TEXT.\n'
      );
      fs.writeFileSync(
        jsonFile,
        JSON.stringify({ coc: { linkUrl: 'https://old.invalid/' } }, null, 2) + '\n'
      );
      fs.writeFileSync(outsideFile, 'do-not-delete');

      const report = {
        items: [
          {
            id: 'del-1',
            entityTitle: 'Dummy',
            category: 'Potentieller Platzhalter / Halluzination',
            severity: 'high',
            summary: 'Halluzinierte Datei löschen',
            newFile: 'src/content/projects/dummy.md',
            applySpec: { kind: 'delete_file', file: 'src/content/projects/dummy.md' },
          },
          {
            id: 'del-traversal',
            entityTitle: 'Traversal Versuch',
            category: 'Potentieller Platzhalter / Halluzination',
            severity: 'critical',
            summary: 'Darf nicht außerhalb von src/content löschen',
            newFile: 'outside.txt',
            applySpec: { kind: 'delete_file', file: '../outside.txt' },
          },
          {
            id: 'fm-1',
            entityTitle: 'Demo URL',
            category: 'Inhaltlicher Fehler / Veraltet',
            severity: 'high',
            summary: 'Falsche projectUrl',
            newFile: 'src/content/projects/demo.md',
            field: 'frontmatter.projectUrl',
            applySpec: {
              kind: 'set_field',
              file: 'src/content/projects/demo.md',
              field: 'projectUrl',
              oldValue: 'https://twitter.com/wrong',
              newValue: 'https://ok-lab-karlsruhe.de/demo',
            },
          },
          {
            id: 'text-1',
            entityTitle: 'Demo Typo',
            category: 'Inhaltlicher Fehler / Veraltet',
            severity: 'low',
            summary: 'Tippfehler korrigieren',
            newFile: 'src/content/projects/demo.md',
            field: 'body',
            applySpec: {
              kind: 'replace_text',
              file: 'src/content/projects/demo.md',
              oldValue: 'Einwohlerzahlen',
              newValue: 'Einwohnerzahlen',
            },
          },
          {
            id: 'json-1',
            entityTitle: 'About CoC Link',
            category: 'Link- / Bild- / Referenzfehler',
            severity: 'medium',
            summary: 'CoC Link korrigieren',
            newFile: 'src/content/pages/about.json',
            field: 'coc.linkUrl',
            applySpec: {
              kind: 'set_field',
              file: 'src/content/pages/about.json',
              field: 'coc.linkUrl',
              oldValue: 'https://old.invalid/',
              newValue: 'https://codefor.de/grundsaetze/',
            },
          },
          {
            id: 'revert-1',
            entityTitle: 'Auto-Fix Revert',
            category: 'Inhalt ausgetauscht',
            severity: 'medium',
            status: 'auto_fixed',
            summary: 'Auto-Fix zurückrollen',
            newFile: 'src/content/projects/demo.md',
            autoFix: {
              applied: true,
              description: 'Text ersetzt',
              beforeValue: 'ORIGINAL_TEXT',
              afterValue: 'FIXED_TEXT',
            },
            applySpec: { kind: 'replace_text', file: 'src/content/projects/demo.md' },
          },
          {
            id: 'commented-1',
            entityTitle: 'Kommentiertes Item',
            category: 'Inhalt ergänzt',
            severity: 'medium',
            summary: 'Soll ins KI-Briefing wegen Kommentar',
            newFile: 'src/content/projects/demo.md',
            applySpec: { kind: 'delete_file', file: 'src/content/projects/demo.md' },
          },
        ],
      };

      const decisions = {
        updatedAt: '2026-11-29T12:00:00Z',
        decisions: {
          'del-1': { action: 'delete', comment: '' },
          'del-traversal': { action: 'delete', comment: '' },
          'fm-1': { action: 'restore_old', comment: '' },
          'text-1': { action: 'restore_old', comment: '' },
          'json-1': { action: 'restore_old', comment: '' },
          'revert-1': { action: 'revert_autofix', comment: '' },
          'commented-1': { action: 'delete', comment: 'Bitte erst mit altem Text zusammenführen' },
        },
      };

      const reportPath = path.join(root, 'tools/audit/audit-report.json');
      const decisionsPath = path.join(root, 'tools/audit/decisions.json');
      const briefingPath = path.join(root, 'tools/audit/ai-apply-briefing.md');
      fs.writeFileSync(reportPath, JSON.stringify(report));
      fs.writeFileSync(decisionsPath, JSON.stringify(decisions));

      // Dry-run must not modify files or write briefing
      const dry = applyDecisions({
        rootDir: root,
        reportPath,
        decisionsPath,
        briefingPath,
        dryRun: true,
      });
      expect(dry.applied).toHaveLength(5);
      expect(dry.aiBriefingCount).toBe(2);
      expect(fs.existsSync(delFile)).toBe(true);
      expect(fs.existsSync(briefingPath)).toBe(false);

      // Real run applies all 5 deterministic changes (including 3 sequential edits to demo.md)
      const real = applyDecisions({
        rootDir: root,
        reportPath,
        decisionsPath,
        briefingPath,
        dryRun: false,
      });
      expect(real.applied).toHaveLength(5);
      expect(real.failed).toHaveLength(0);
      expect(fs.existsSync(delFile)).toBe(false);
      expect(fs.existsSync(outsideFile)).toBe(true);

      const updatedMd = fs.readFileSync(mdFile, 'utf8');
      expect(updatedMd).toMatch(/projectUrl: https:\/\/ok-lab-karlsruhe\.de\/demo/);
      expect(updatedMd).toContain('Einwohnerzahlen');
      expect(updatedMd).toContain('ORIGINAL_TEXT');

      const updatedJson = JSON.parse(fs.readFileSync(jsonFile, 'utf8'));
      expect(updatedJson.coc.linkUrl).toBe('https://codefor.de/grundsaetze/');

      const briefing = fs.readFileSync(briefingPath, 'utf8');
      expect(briefing).toContain('commented-1');
      expect(briefing).toContain('Bitte erst mit altem Text zusammenführen');
      expect(briefing).toContain('del-traversal');
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('server API serves report, saves decisions atomically, and exports briefing', async () => {
    const root = mkTempWorkspace();
    const auditDir = path.join(root, 'tools/audit');
    const reportPath = path.join(auditDir, 'audit-report.json');
    const decisionsPath = path.join(auditDir, 'decisions.json');
    const briefingPath = path.join(auditDir, 'ai-apply-briefing.md');
    fs.writeFileSync(
      reportPath,
      JSON.stringify({
        items: [
          {
            id: 'srv-1',
            entityTitle: 'Test Item',
            category: 'Inhalt ergänzt',
            severity: 'info',
            summary: 'Summary',
            newFile: 'src/content/projects/a.md',
          },
        ],
        coverage: {
          newFiles: { total: 1, covered: 1, percent: 100, missing: [] },
          oldDeFiles: { total: 0, covered: 0, percent: 100, missing: [] },
        },
        summary: { totalItems: 1 },
        unchangedOrCleanNotes: [],
      })
    );

    const server = createAuditServer({
      rootDir: root,
      auditDir,
      webDir: path.join(process.cwd(), 'tools/audit/web'),
      reportPath,
      decisionsPath,
      briefingPath,
    });

    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    const base = `http://127.0.0.1:${port}`;

    try {
      const repRes = await fetch(`${base}/api/report`);
      expect(repRes.status).toBe(200);
      const rep = await repRes.json();
      expect(rep.items).toHaveLength(1);

      const emptyDec = await (await fetch(`${base}/api/decisions`)).json();
      expect(emptyDec).toEqual({ updatedAt: null, decisions: {} });

      const saveRes = await fetch(`${base}/api/decisions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          decisions: { 'srv-1': { action: 'custom', comment: 'Bitte umformulieren' } },
        }),
      });
      expect(saveRes.status).toBe(200);
      expect(fs.existsSync(decisionsPath)).toBe(true);

      const expRes = await fetch(`${base}/api/export-briefing`, { method: 'POST' });
      expect(expRes.status).toBe(200);
      const exp = await expRes.json();
      expect(exp.ok).toBe(true);
      expect(exp.markdown).toContain('Bitte umformulieren');
      expect(fs.existsSync(briefingPath)).toBe(true);

      const htmlRes = await fetch(`${base}/`);
      expect(htmlRes.status).toBe(200);
      expect(await htmlRes.text()).toContain('Content-Audit Review');
    } finally {
      await new Promise((resolve) => server.close(resolve));
      fs.rmSync(root, { recursive: true, force: true });
    }
  });
});
