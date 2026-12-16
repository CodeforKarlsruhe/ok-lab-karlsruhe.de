import { describe, expect, it } from 'vitest';
import { createMarkdownProcessor } from '@astrojs/markdown-remark';
import { remarkMarkdocTable } from './remark-markdoc-table';
import { rehypeMarkdownExternalLinks } from './rehype-markdown-external-links';

async function renderMd(md: string): Promise<string> {
  const processor = await createMarkdownProcessor({
    remarkPlugins: [remarkMarkdocTable],
    rehypePlugins: [rehypeMarkdownExternalLinks],
  });
  const result = await processor.render(md);
  return result.code;
}

describe('rehypeMarkdownExternalLinks', () => {
  it('opens http and https links in a new tab with rel without injecting span markup', async () => {
    const html = await renderMd(
      'Besuche [Boudicca](https://boudicca.events/search) oder [Example](http://example.org).'
    );

    expect(html).toContain(
      '<a href="https://boudicca.events/search" target="_blank" rel="noopener noreferrer">Boudicca</a>'
    );
    expect(html).toContain(
      '<a href="http://example.org" target="_blank" rel="noopener noreferrer">Example</a>'
    );
    expect(html).not.toContain('link-arrow');
    expect(html).not.toContain('<span');
  });

  it('leaves internal paths, anchors, and mailto links untouched', async () => {
    const html = await renderMd(
      '[Projekt](/projekte/faecher-app), [Abschnitt](#idee) und [Mail](mailto:info@ok-lab-karlsruhe.de).'
    );

    expect(html).toContain('<a href="/projekte/faecher-app">Projekt</a>');
    expect(html).toContain('<a href="#idee">Abschnitt</a>');
    expect(html).toContain('<a href="mailto:info@ok-lab-karlsruhe.de">Mail</a>');
    expect(html).not.toContain('target="_blank"');
  });

  it('transforms external links inside markdoc tables', async () => {
    const md = [
      '{% table %}',
      '',
      '- Name',
      '- Link',
      '',
      '---',
      '',
      '- Intern',
      '- [LOKAL](/projekte/lokal-app)',
      '',
      '---',
      '',
      '- Extern',
      '- [KarlsUNRUH](https://karlsunruh.org/)',
      '',
      '{% /table %}',
    ].join('\n');

    const html = await renderMd(md);

    expect(html).toContain('<td><a href="/projekte/lokal-app">LOKAL</a></td>');
    expect(html).toContain(
      '<td><a href="https://karlsunruh.org/" target="_blank" rel="noopener noreferrer">KarlsUNRUH</a></td>'
    );
    expect(html).not.toContain('link-arrow');
  });

  it('sets target and rel on linked images without injecting span markup', async () => {
    const html = await renderMd('[![Logo](/logo.png)](https://example.com)');

    expect(html).toContain(
      '<a href="https://example.com" target="_blank" rel="noopener noreferrer"><img src="/logo.png" alt="Logo"></a>'
    );
    expect(html).not.toContain('link-arrow');
  });
});
