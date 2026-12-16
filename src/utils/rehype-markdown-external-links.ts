interface HastNode {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

const EXTERNAL_HREF_RE = /^(https?|webcal):\/\//i;

function isExternalHref(href: unknown): boolean {
  return typeof href === 'string' && EXTERNAL_HREF_RE.test(href.trim());
}

function mergeRel(existing: unknown): string {
  const tokens = new Set<string>();
  if (typeof existing === 'string') {
    for (const part of existing.split(/\s+/)) {
      if (part) tokens.add(part.toLowerCase());
    }
  } else if (Array.isArray(existing)) {
    for (const part of existing) {
      if (typeof part === 'string' && part.trim()) {
        tokens.add(part.trim().toLowerCase());
      }
    }
  }
  tokens.add('noopener');
  tokens.add('noreferrer');
  return Array.from(tokens).join(' ');
}

function visit(nodes: HastNode[]): void {
  for (const node of nodes) {
    if (node.type !== 'element') continue;

    if (node.tagName === 'a' && isExternalHref(node.properties?.href)) {
      node.properties = {
        ...node.properties,
        target: '_blank',
        rel: mergeRel(node.properties?.rel),
      };
      continue;
    }

    if (node.children) {
      visit(node.children);
    }
  }
}

/** Opens external links in Markdown bodies in a new tab with safe rel attributes. */
export function rehypeMarkdownExternalLinks() {
  return (tree: HastNode) => {
    if (tree.children) {
      visit(tree.children);
    }
  };
}
