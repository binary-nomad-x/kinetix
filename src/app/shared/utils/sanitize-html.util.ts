/**
 * Strict allowlist HTML sanitizer used before rich content reaches `[innerHTML]`.
 * Angular's own DomSanitizer still runs on top of this output — we never call
 * `bypassSecurityTrustHtml`.
 */

const ALLOWED_TAGS = new Set([
  'p', 'br', 'hr', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'ul', 'ol', 'li', 'blockquote', 'pre', 'code',
  'strong', 'b', 'em', 'i', 'u', 's', 'del', 'mark', 'small', 'sub', 'sup', 'span', 'div',
  'a', 'img', 'figure', 'figcaption',
  'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'caption',
]);

/** Elements removed together with all of their descendants. */
const DROP_WITH_CONTENT = new Set([
  'script', 'style', 'iframe', 'object', 'embed', 'svg', 'math', 'template',
  'noscript', 'form', 'input', 'button', 'textarea', 'select', 'option',
  'link', 'meta', 'base', 'title', 'head', 'canvas', 'audio', 'video', 'source',
]);

const VOID_TAGS = new Set(['br', 'hr', 'img']);

const ALLOWED_ATTRS: Record<string, ReadonlySet<string>> = {
  a: new Set(['href', 'title', 'target', 'rel']),
  img: new Set(['src', 'alt', 'title', 'width', 'height', 'loading']),
  th: new Set(['colspan', 'rowspan']),
  td: new Set(['colspan', 'rowspan']),
};

const NUMERIC_ATTRS = new Set(['width', 'height', 'colspan', 'rowspan']);

/** Escapes text for safe interpolation into generated HTML. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Escapes an attribute value for generated HTML. */
function escapeAttr(value: string): string {
  return escapeHtml(value).replace(/`/g, '&#96;');
}

/** Removes control characters and whitespace used to obfuscate URL schemes. */
function normalizeUrl(value: string): string {
  // Strip ASCII control characters and collapse leading whitespace.
  return value.replace(/[\u0000-\u001F\u007F]/g, '').trim();
}

/**
 * Validates a URL against the allowlist for links (`kind: 'href'`) or images
 * (`kind: 'src'`). Returns a safe URL or `null` when it must be dropped.
 */
export function sanitizeUrl(value: string, kind: 'href' | 'src' = 'href'): string | null {
  const url = normalizeUrl(value);
  if (!url) return null;
  const lower = url.toLowerCase();
  if (lower.startsWith('javascript:') || lower.startsWith('vbscript:') || lower.startsWith('file:')) {
    return null;
  }
  if (lower.startsWith('data:')) {
    // Only allow raster image data URLs for images; never links or SVG.
    if (kind === 'src' && /^data:image\/(png|jpe?g|gif|webp);base64,[a-z0-9+/=\s]+$/i.test(url)) {
      return url;
    }
    return null;
  }
  if (/^[a-z][a-z0-9+.-]*:/i.test(lower)) {
    const scheme = lower.slice(0, lower.indexOf(':'));
    if (scheme === 'http' || scheme === 'https') return url;
    if (kind === 'href' && (scheme === 'mailto' || scheme === 'tel')) return url;
    return null;
  }
  // Relative URLs (including fragments and path-relative forms) are allowed.
  if (url.startsWith('//')) {
    return kind === 'href' || kind === 'src' ? `https:${url}` : null;
  }
  return url;
}

function sanitizeElement(element: Element): string {
  const tag = element.tagName.toLowerCase();
  if (DROP_WITH_CONTENT.has(tag)) return '';

  const children = (): string =>
    Array.from(element.childNodes)
      .map((node) => sanitizeNode(node))
      .join('');

  if (!ALLOWED_TAGS.has(tag)) {
    // Unwrap unknown inline/semantic elements while keeping their safe content.
    return children();
  }

  const allowedAttrs = ALLOWED_ATTRS[tag];
  const attrs: string[] = [];
  if (allowedAttrs) {
    for (const attr of Array.from(element.attributes)) {
      const name = attr.name.toLowerCase();
      if (!allowedAttrs.has(name)) continue;
      const raw = attr.value;
      if (name === 'href' || name === 'src') {
        const safeUrl = sanitizeUrl(raw, name === 'src' ? 'src' : 'href');
        if (!safeUrl) continue;
        attrs.push(`${name}="${escapeAttr(safeUrl)}"`);
        continue;
      }
      if (NUMERIC_ATTRS.has(name)) {
        const numeric = raw.replace(/[^0-9]/g, '');
        if (numeric) attrs.push(`${name}="${numeric}"`);
        continue;
      }
      if (name === 'target') {
        if (raw === '_blank' || raw === '_self') attrs.push(`target="${raw}"`);
        continue;
      }
      if (name === 'loading') {
        if (raw === 'lazy' || raw === 'eager') attrs.push(`loading="${raw}"`);
        continue;
      }
      if (name === 'rel') {
        const tokens = raw
          .toLowerCase()
          .split(/\s+/)
          .filter((token) => ['noopener', 'noreferrer', 'nofollow', 'ugc', 'external'].includes(token));
        if (tokens.length) attrs.push(`rel="${tokens.join(' ')}"`);
        continue;
      }
      attrs.push(`${name}="${escapeAttr(raw)}"`);
    }
  }

  if (tag === 'img') {
    const hasSrc = attrs.some((attr) => attr.startsWith('src='));
    if (!hasSrc) return '';
    const hasAlt = attrs.some((attr) => attr.startsWith('alt='));
    if (!hasAlt) attrs.push('alt=""');
    if (!attrs.some((attr) => attr.startsWith('loading='))) attrs.push('loading="lazy"');
  }

  if (tag === 'a' && attrs.some((attr) => attr.startsWith('target="_blank"'))) {
    if (!attrs.some((attr) => attr.startsWith('rel='))) {
      attrs.push('rel="noopener noreferrer"');
    } else {
      const relIndex = attrs.findIndex((attr) => attr.startsWith('rel='));
      const relValue = attrs[relIndex].slice(5, -1);
      const tokens = new Set(relValue.split(/\s+/).filter(Boolean));
      tokens.add('noopener');
      tokens.add('noreferrer');
      attrs[relIndex] = `rel="${[...tokens].join(' ')}"`;
    }
  }

  const attrString = attrs.length ? ` ${attrs.join(' ')}` : '';
  if (VOID_TAGS.has(tag)) return `<${tag}${attrString}>`;
  return `<${tag}${attrString}>${children()}</${tag}>`;
}

function sanitizeNode(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return escapeHtml(node.textContent ?? '');
  if (node.nodeType === Node.ELEMENT_NODE) return sanitizeElement(node as Element);
  // Comments, processing instructions, CDATA etc. are dropped.
  return '';
}

/** Fallback used only when no DOM implementation exists (non-browser contexts). */
function sanitizeWithoutDom(html: string): string {
  const withoutDangerous = html
    .replace(/<(script|style|iframe|object|embed|svg|math|template|noscript)[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<(script|style|iframe|object|embed|svg|math|template|noscript)[^>]*\/?>/gi, '');
  return escapeHtml(withoutDangerous).replace(/\r?\n/g, '<br>');
}

/**
 * Parses and sanitises untrusted HTML using the strict allowlist above.
 * Handles malformed HTML and entities through the browser parser, strips
 * scripts/event handlers/dangerous URLs, and preserves safe formatting.
 */
export function sanitizeHtml(html: string | null | undefined): string {
  if (!html || !html.trim()) return '';
  if (typeof DOMParser === 'undefined') return sanitizeWithoutDom(html);
  const doc = new DOMParser().parseFromString(`<!doctype html><body>${html}</body>`, 'text/html');
  const root = doc.body;
  if (!root) return '';
  const output = Array.from(root.childNodes)
    .map((node) => sanitizeNode(node))
    .join('')
    .replace(/<p>\s*<\/p>/gi, '')
    .trim();
  return output;
}
