import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  findExternalCssRequests,
  findExternalHtmlRequests,
  scanDistForExternalRequests,
} from './check-external-requests.mjs';

describe('check-external-requests', () => {
  it('detects external subresource requests in HTML', () => {
    const html = `
      <!doctype html>
      <html>
        <head>
          <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter">
          <link rel="preconnect" href="//fonts.gstatic.com">
          <script src="https://cdn.jsdelivr.net/npm/foo@1/foo.min.js"></script>
          <style>.hero { background-image: url("https://cdn.example.org/bg.webp"); }</style>
        </head>
        <body>
          <iframe src="https://www.youtube.com/embed/abc"></iframe>
          <img src="https://example.org/hotlink.png" srcset="https://example.org/1x.png 1x, /local.png 2x">
          <video poster="https://example.org/poster.jpg" src="/local.mp4"></video>
          <div style="background: url(https://tracker.example.org/pixel.gif)"></div>
        </body>
      </html>
    `;

    const findings = findExternalHtmlRequests(html);
    expect(findings).toEqual(
      expect.arrayContaining([
        { kind: 'link[rel=stylesheet]', url: 'https://fonts.googleapis.com/css2?family=Inter' },
        { kind: 'link[rel=preconnect]', url: '//fonts.gstatic.com' },
        { kind: 'script[src]', url: 'https://cdn.jsdelivr.net/npm/foo@1/foo.min.js' },
        { kind: 'css-url', url: 'https://cdn.example.org/bg.webp' },
        { kind: 'iframe[src]', url: 'https://www.youtube.com/embed/abc' },
        { kind: 'img[src]', url: 'https://example.org/hotlink.png' },
        { kind: 'img[srcset]', url: 'https://example.org/1x.png' },
        { kind: 'video[poster]', url: 'https://example.org/poster.jpg' },
        { kind: 'style-attr:css-url', url: 'https://tracker.example.org/pixel.gif' },
      ])
    );
  });

  it('ignores normal links, canonical/alternate links, meta tags, JSON-LD, comments, and local/same-origin URLs', () => {
    const html = `
      <!-- <script src="https://evil.example.org/commented.js"></script> -->
      <link rel="canonical" href="https://ok-lab-karlsruhe.de/projekte/">
      <link rel="alternate" type="application/rss+xml" href="https://example.org/feed.xml">
      <link rel="stylesheet" href="https://ok-lab-karlsruhe.de/_astro/app.css">
      <link rel="stylesheet" href="/_astro/local.css">
      <meta property="og:image" content="https://example.org/og.png">
      <script type="application/ld+json">{"@id":"https://example.org/org","url":"https://other.example.org"}</script>
      <a href="https://example.org/external-link">Extern</a>
      <img src="data:image/svg+xml;base64,abc" alt="">
      <img src="/assets/images/okl.svg" alt="Logo">
    `;

    expect(findExternalHtmlRequests(html)).toEqual([]);
  });

  it('detects external @import and url() in CSS while ignoring comments and local assets', () => {
    const css = `
      /* @import "https://ignored.example.org/a.css"; */
      @import "https://fonts.googleapis.com/css2?family=Roboto";
      .a { background: url("/assets/bg.webp"); }
      .b { background: url('https://ok-lab-karlsruhe.de/assets/ok.webp'); }
      .c { background: url(data:image/png;base64,xyz); }
      .d { src: url("https://fonts.gstatic.com/s/inter.woff2"); }
    `;

    expect(findExternalCssRequests(css)).toEqual([
      { kind: 'css@import', url: 'https://fonts.googleapis.com/css2?family=Roboto' },
      { kind: 'css-url', url: 'https://fonts.gstatic.com/s/inter.woff2' },
    ]);
  });

  it('scans a dist directory recursively', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ext-req-test-'));
    try {
      const subDir = path.join(tmpDir, 'nested');
      fs.mkdirSync(subDir, { recursive: true });
      fs.writeFileSync(path.join(tmpDir, 'index.html'), '<a href="https://example.org">OK</a>');
      fs.writeFileSync(
        path.join(subDir, 'page.html'),
        '<script src="https://unpkg.com/lib.js"></script>'
      );
      fs.writeFileSync(
        path.join(subDir, 'app.css'),
        '.x { background: url(https://cdn.example.org/a.png); }'
      );

      const result = scanDistForExternalRequests(tmpDir);
      expect(result.htmlCount).toBe(2);
      expect(result.cssCount).toBe(1);
      expect(result.findings).toEqual([
        { file: 'nested/app.css', kind: 'css-url', url: 'https://cdn.example.org/a.png' },
        { file: 'nested/page.html', kind: 'script[src]', url: 'https://unpkg.com/lib.js' },
      ]);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
