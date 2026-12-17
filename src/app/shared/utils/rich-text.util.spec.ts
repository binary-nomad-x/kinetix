import { prepareArticleHtml, renderRichText } from './rich-text.util';

describe('renderRichText', () => {
  it('returns an empty string for empty or whitespace-only input', () => {
    expect(renderRichText(null)).toBe('');
    expect(renderRichText(undefined)).toBe('');
    expect(renderRichText('')).toBe('');
    expect(renderRichText('  \n  ')).toBe('');
  });

  it('renders Markdown headings and paragraphs with soft line breaks', () => {
    const result = renderRichText('# Title\n\n## Section\n\nFirst line\nsecond line');

    expect(result).toBe('<h1>Title</h1><h2>Section</h2><p>First line<br>second line</p>');
  });

  it('renders unordered and ordered lists', () => {
    expect(renderRichText('- one\n- two\n\n1. first\n2. second'))
      .toBe('<ul><li>one</li><li>two</li></ul><ol><li>first</li><li>second</li></ol>');
  });

  it('renders emphasis, strikethrough and inline code', () => {
    expect(renderRichText('**bold** *italic* ~~gone~~ and `x < y`'))
      .toBe('<p><strong>bold</strong> <em>italic</em> <del>gone</del> and <code>x &lt; y</code></p>');
  });

  it('renders links with safe defaults', () => {
    expect(renderRichText('[Docs](https://example.com/docs)'))
      .toBe('<p><a href="https://example.com/docs" target="_blank" rel="noopener noreferrer">Docs</a></p>');
    expect(renderRichText('[Guide](/guide)'))
      .toBe('<p><a href="/guide" target="_blank" rel="noopener noreferrer">Guide</a></p>');
  });

  it('renders fenced code blocks with escaped contents', () => {
    expect(renderRichText('```ts\nconst a = 1 < 2 && b > 0;\n```'))
      .toBe('<pre><code>const a = 1 &lt; 2 &amp;&amp; b &gt; 0;</code></pre>');
    expect(renderRichText('```\nunfinished'))
      .toBe('<pre><code>unfinished</code></pre>');
  });

  it('renders blockquotes and horizontal rules', () => {
    expect(renderRichText('> quoted\n\n---\n\nafter'))
      .toBe('<blockquote><p>quoted</p></blockquote><hr><p>after</p>');
  });

  it('neutralises unsafe Markdown links instead of emitting an anchor', () => {
    const jsResult = renderRichText('[bad](javascript:alert(1))');
    expect(jsResult).toContain('bad');
    expect(jsResult).not.toContain('<a');
    expect(jsResult).not.toContain('javascript:');

    const dataResult = renderRichText('[bad](data:text/html;base64,PHNjcmlwdD4=)');
    expect(dataResult).toContain('bad');
    expect(dataResult).not.toContain('<a');
    expect(dataResult).not.toContain('data:');
  });

  it('sanitises HTML passed directly as the source', () => {
    expect(renderRichText('<p onclick="alert(1)">safe</p><script>bad()</script>'))
      .toBe('<p>safe</p>');
    expect(() => renderRichText('<p><strong>broken')).not.toThrow();
  });
});

describe('prepareArticleHtml', () => {
  it('returns empty html and toc for empty input', () => {
    expect(prepareArticleHtml(null)).toEqual({ html: '', toc: [] });
    expect(prepareArticleHtml('   ')).toEqual({ html: '', toc: [] });
  });

  it('adds ids to h2-h4 and builds a toc from h2 and h3 only', () => {
    const result = prepareArticleHtml(
      '# Title\n\n## Introduction\n\nBody.\n\n## Another\n\nMore.\n\n### Detail\n\n### Deep detail\n\n#### Note\n\nEnd.'
    );

    expect(result.toc).toEqual([
      { id: 'introduction', text: 'Introduction', level: 2 },
      { id: 'another', text: 'Another', level: 2 },
      { id: 'detail', text: 'Detail', level: 3 },
      { id: 'deep-detail', text: 'Deep detail', level: 3 },
    ]);
    expect(result.html).toContain('<h1>Title</h1>');
    expect(result.html).toContain('<h2 id="introduction">Introduction</h2>');
    expect(result.html).toContain('<h3 id="detail">Detail</h3>');
    expect(result.html).toContain('<h4 id="note">Note</h4>');
  });

  it('gives repeated headings unique ids', () => {
    const result = prepareArticleHtml('## Repeat\n\ntext\n\n## Repeat\n\nmore');

    expect(result.toc).toEqual([
      { id: 'repeat', text: 'Repeat', level: 2 },
      { id: 'repeat-2', text: 'Repeat', level: 2 },
    ]);
    expect(result.html).toContain('<h2 id="repeat">Repeat</h2>');
    expect(result.html).toContain('<h2 id="repeat-2">Repeat</h2>');
  });

  it('avoids collisions between natural and generated heading ids', () => {
    const result = prepareArticleHtml(
      '## Repeat\n\none\n\n## Repeat\n\ntwo\n\n## Repeat 2\n\nthree',
    );

    expect(result.toc.map((heading) => heading.id)).toEqual(['repeat', 'repeat-2', 'repeat-2-2']);
  });

  it('keeps Markdown rendering when inline HTML tags are present', () => {
    expect(renderRichText('## Title<br>\n\n- one<br>- two'))
      .toBe('<h2>Title&lt;br&gt;</h2><ul><li>one&lt;br&gt;</li><li>two</li></ul>');
  });

  it('normalises heading text into url-safe ids', () => {
    const result = prepareArticleHtml('## Hello, World! & Friends\n\ntext');

    expect(result.toc).toEqual([{ id: 'hello-world-friends', text: 'Hello, World! & Friends', level: 2 }]);
  });

  it('builds an ordered toc for a long post', () => {
    const source = Array.from({ length: 12 }, (_, index) => `## Chapter ${index + 1}\n\nText ${index + 1}.`).join('\n\n');
    const result = prepareArticleHtml(source);

    expect(result.toc.length).toBe(12);
    expect(result.toc[0]).toEqual({ id: 'chapter-1', text: 'Chapter 1', level: 2 });
    expect(result.toc[11]).toEqual({ id: 'chapter-12', text: 'Chapter 12', level: 2 });
  });

  it('preserves safe markup generated from Markdown', () => {
    const result = prepareArticleHtml('## Safe\n\nA **bold** [link](https://x.test) and `code`.\n\n- one\n- two');

    expect(result.html).toContain('<h2 id="safe">Safe</h2>');
    expect(result.html).toContain('<strong>bold</strong>');
    expect(result.html).toContain('<a href="https://x.test" target="_blank" rel="noopener noreferrer">link</a>');
    expect(result.html).toContain('<code>code</code>');
    expect(result.html).toContain('<ul><li>one</li><li>two</li></ul>');
  });

  it('preserves safe markup in HTML sources', () => {
    const source =
      '<h2>Safe</h2>' +
      '<p>A <strong>bold</strong> <a href="https://x.test">link</a> and <code>code</code>.</p>' +
      '<ul><li>one</li><li>two</li></ul>';
    const result = prepareArticleHtml(source);

    expect(result.html).toContain('<h2 id="safe">Safe</h2>');
    expect(result.html).toContain('<strong>bold</strong>');
    expect(result.html).toContain('<a href="https://x.test">link</a>');
    expect(result.html).toContain('<code>code</code>');
    expect(result.html).toContain('<ul><li>one</li><li>two</li></ul>');
  });

  it('does not promote unsafe content into the article or toc', () => {
    const result = prepareArticleHtml('## Safe\n\n[bad](javascript:alert(1))');

    expect(result.toc).toEqual([{ id: 'safe', text: 'Safe', level: 2 }]);
    expect(result.html).not.toContain('<a');
    expect(result.html).not.toContain('javascript:');
    expect(() => prepareArticleHtml('<h2>ok</h2><p><strong>unclosed')).not.toThrow();
  });
});
