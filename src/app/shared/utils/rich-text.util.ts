import { escapeHtml, sanitizeHtml, sanitizeUrl } from './sanitize-html.util';

/** Heading entry used to build an article table of contents. */
export interface TocHeading {
  id: string;
  text: string;
  level: number;
}

/** Sanitised article body plus its extracted headings. */
export interface PreparedArticle {
  html: string;
  toc: TocHeading[];
}

/** Inline tags can coexist with Markdown; only block markup switches modes. */
const INLINE_ONLY_TAGS = new Set([
  'a', 'b', 'br', 'code', 'del', 'em', 'i', 'img', 'mark', 's', 'small', 'span', 'strong', 'sub', 'sup', 'u',
]);

/** True when the source uses block-level HTML that should be sanitised directly. */
function looksLikeHtml(source: string): boolean {
  for (const match of source.matchAll(/<\/?([a-z][\w-]*)/gi)) {
    if (!INLINE_ONLY_TAGS.has(match[1].toLowerCase())) return true;
  }
  return false;
}

/** Converts inline Markdown syntax to HTML for a single line. */
function renderInline(source: string): string {
  const codeTokens: string[] = [];
  const withPlaceholders = source.replace(/`([^`]+)`/g, (_match, code: string) => {
    const index = codeTokens.length;
    codeTokens.push(`<code>${escapeHtml(code)}</code>`);
    return `\u0000CODE${index}\u0000`;
  });

  const renderText = (raw: string): string => {
    let text = escapeHtml(raw);
    // Images: ![alt](url)
    text = text.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+&quot;[^&]*&quot;)?\)/g, (_m, alt: string, url: string) => {
      const safe = sanitizeUrl(url, 'src');
      return safe ? `<img src="${safe}" alt="${alt}" loading="lazy">` : '';
    });
    // Links: [label](url)
    text = text.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+&quot;[^&]*&quot;)?\)/g, (_m, label: string, url: string) => {
      const safe = sanitizeUrl(url, 'href');
      return safe
        ? `<a href="${safe}" target="_blank" rel="noopener noreferrer">${label}</a>`
        : label;
    });
    // Bold, italic, strikethrough
    text = text
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/__([^_]+)__/g, '<strong>$1</strong>')
      .replace(/~~([^~]+)~~/g, '<del>$1</del>')
      .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>')
      .replace(/(^|[^_])_([^_\n]+)_/g, '$1<em>$2</em>');
    return text;
  };

  // Render each text chunk around code placeholders so code is never formatted.
  const parts = withPlaceholders.split(/(\u0000CODE\d+\u0000)/g);
  return parts
    .map((part) => {
      const match = /^\u0000CODE(\d+)\u0000$/.exec(part);
      if (match) return codeTokens[Number(match[1])] ?? '';
      return renderText(part);
    })
    .join('');
}

/** Renders a Markdown subset (headings, lists, quotes, code, links, emphasis). */
function renderMarkdown(source: string): string {
  const lines = source.replace(/\r\n?/g, '\n').split('\n');
  const output: string[] = [];
  let paragraph: string[] = [];
  let listType: 'ul' | 'ol' | null = null;
  let codeBlock: string[] | null = null;

  const flushParagraph = (): void => {
    if (!paragraph.length) return;
    output.push(`<p>${paragraph.map((line) => renderInline(line)).join('<br>')}</p>`);
    paragraph = [];
  };
  const flushList = (): void => {
    if (listType) {
      output.push(`</${listType}>`);
      listType = null;
    }
  };
  const flushAll = (): void => {
    flushParagraph();
    flushList();
  };

  for (const line of lines) {
    const fence = /^```\s*([\w-]*)\s*$/.exec(line);
    if (fence) {
      if (codeBlock) {
        output.push(`<pre><code>${escapeHtml(codeBlock.join('\n'))}</code></pre>`);
        codeBlock = null;
      } else {
        flushAll();
        codeBlock = [];
      }
      continue;
    }
    if (codeBlock) {
      codeBlock.push(line);
      continue;
    }

    if (!line.trim()) {
      flushAll();
      continue;
    }

    const heading = /^(#{1,6})\s+(.+)$/.exec(line);
    if (heading) {
      flushAll();
      const level = heading[1].length;
      output.push(`<h${level}>${renderInline(heading[2].trim())}</h${level}>`);
      continue;
    }

    if (/^(\*{3,}|-{3,}|_{3,})\s*$/.test(line.trim())) {
      flushAll();
      output.push('<hr>');
      continue;
    }

    const quote = /^>\s?(.*)$/.exec(line);
    if (quote) {
      flushAll();
      output.push(`<blockquote><p>${renderInline(quote[1])}</p></blockquote>`);
      continue;
    }

    const unordered = /^\s*[-*+]\s+(.+)$/.exec(line);
    if (unordered) {
      flushParagraph();
      if (listType !== 'ul') {
        flushList();
        output.push('<ul>');
        listType = 'ul';
      }
      output.push(`<li>${renderInline(unordered[1])}</li>`);
      continue;
    }

    const ordered = /^\s*\d+[.)]\s+(.+)$/.exec(line);
    if (ordered) {
      flushParagraph();
      if (listType !== 'ol') {
        flushList();
        output.push('<ol>');
        listType = 'ol';
      }
      output.push(`<li>${renderInline(ordered[1])}</li>`);
      continue;
    }

    flushList();
    paragraph.push(line);
  }

  if (codeBlock) output.push(`<pre><code>${escapeHtml(codeBlock.join('\n'))}</code></pre>`);
  flushAll();
  return output.join('');
}

/**
 * Renders editor/article content safely: HTML sources are sanitised, while
 * Markdown sources are converted to HTML and then sanitised. Empty or invalid
 * input yields an empty string instead of throwing.
 */
export function renderRichText(source: string | null | undefined): string {
  if (!source || !source.trim()) return '';
  const html = looksLikeHtml(source) ? source : renderMarkdown(source);
  return sanitizeHtml(html);
}

/** Builds a URL-safe, globally unique id for a heading. */
function headingId(text: string, used: Set<string>): string {
  const base =
    text
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/[\s_]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '') || 'section';
  let candidate = base;
  let suffix = 2;
  while (used.has(candidate)) {
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }
  used.add(candidate);
  return candidate;
}

/**
 * Renders article content, adds stable ids to headings and extracts a table of
 * contents (h2–h4). Safe to call repeatedly; never throws on malformed input.
 */
export function prepareArticleHtml(source: string | null | undefined): PreparedArticle {
  const safeHtml = renderRichText(source);
  if (!safeHtml) return { html: '', toc: [] };
  if (typeof DOMParser === 'undefined') return { html: safeHtml, toc: [] };

  const doc = new DOMParser().parseFromString(`<!doctype html><body>${safeHtml}</body>`, 'text/html');
  const root = doc.body;
  if (!root) return { html: safeHtml, toc: [] };

  const used = new Set<string>();
  const toc: TocHeading[] = [];
  const headings = Array.from(root.querySelectorAll('h2, h3, h4'));
  for (const heading of headings) {
    const text = (heading.textContent ?? '').trim();
    if (!text) continue;
    const id = headingId(text, used);
    heading.setAttribute('id', id);
    const level = Number(heading.tagName.slice(1));
    // Only include headings that carry an id for deep-linking; h4 is kept in
    // the body but omitted from the TOC to avoid an overly long list.
    if (level <= 3) toc.push({ id, text, level });
  }
  return { html: root.innerHTML, toc };
}
