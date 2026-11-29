# Content-Audit Review & Apply Tools

Lokales Review-Werkzeug (Zero-Dependency Node.js) für den Content-Audit zwischen `../codeforka` und `oklab-home`.

## Nutzung

1. **Report zusammenführen** (dedupliziert alle `parts/*.json`, ergänzt unberücksichtigte defekte Links und Auto-Fix-Status):
   `node tools/audit/merge-report.mjs`
2. **Review-Webapp starten** (Standard: `http://127.0.0.1:4399`, Port via `PORT=...`):
   `node tools/audit/server.mjs`
   Entscheidungen werden atomar in `tools/audit/decisions.json` gespeichert.
3. **Änderungen prüfen (Dry-Run) & anwenden**:
   `node tools/audit/apply.mjs --dry-run`
   `node tools/audit/apply.mjs`
   Deterministische Änderungen in `src/content/` werden direkt angewendet; Kommentare, Merges und komplexe Fälle landen als ausführbare Auftragsliste in `tools/audit/ai-apply-briefing.md`.
4. **Selbsttest ausführen**:
   `pnpm test tools/audit/audit-tools.test.mjs`
