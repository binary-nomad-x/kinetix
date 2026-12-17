import { escapeHtml, sanitizeHtml, sanitizeUrl } from './sanitize-html.util';

describe('escapeHtml', () => {
  it('escapes all characters that are significant in HTML', () => {
    expect(escapeHtml('&<>"\'')).toBe('&amp;&lt;&gt;&quot;&#39;');
  });

  it('leaves ordinary text untouched', () => {
    expect(escapeHtml('plain text 123')).toBe('plain text 123');
  });
});

describe('sanitizeUrl', () => {
  it('allows http(s), mailto/tel for links and relative URLs', () => {
    expect(sanitizeUrl('https://example.com/path')).toBe('https://example.com/path');
    expect(sanitizeUrl('http://example.com/path')).toBe('http://example.com/path');
    expect(sanitizeUrl('mailto:hi@example.com')).toBe('mailto:hi@example.com');
    expect(sanitizeUrl('tel:+15551234')).toBe('tel:+15551234');
    expect(sanitizeUrl('/relative/path')).toBe('/relative/path');
    expect(sanitizeUrl('#fragment')).toBe('#fragment');
    expect(sanitizeUrl('docs/page.html')).toBe('docs/page.html');
  });

  it('rejects executable and non-allowlisted schemes', () => {
    expect(sanitizeUrl('javascript:alert(1)')).toBeNull();
    expect(sanitizeUrl('  JAVASCRIPT:alert(1)  ')).toBeNull();
    expect(sanitizeUrl('ja\u0000vascript:alert(1)')).toBeNull();
    expect(sanitizeUrl('vbscript:msgbox(1)')).toBeNull();
    expect(sanitizeUrl('file:///etc/passwd')).toBeNull();
    expect(sanitizeUrl('ftp://example.com/x')).toBeNull();
    expect(sanitizeUrl('')).toBeNull();
    expect(sanitizeUrl('   ')).toBeNull();
  });

  it('only allows raster data URLs for image sources, never for links or SVG', () => {
    expect(sanitizeUrl('data:image/png;base64,AAAA', 'src')).toBe('data:image/png;base64,AAAA');
    expect(sanitizeUrl(' data:image/jpeg;base64,/9j/4AAQ ', 'src')).toBe('data:image/jpeg;base64,/9j/4AAQ');
    expect(sanitizeUrl('data:image/png;base64,AAAA')).toBeNull();
    expect(sanitizeUrl('data:image/svg+xml;base64,PHN2Zz4=', 'src')).toBeNull();
    expect(sanitizeUrl('data:text/html;base64,PHNjcmlwdD4=', 'src')).toBeNull();
  });

  it('restricts mailto/tel to links and upgrades protocol-relative URLs', () => {
    expect(sanitizeUrl('mailto:hi@example.com', 'src')).toBeNull();
    expect(sanitizeUrl('tel:123', 'src')).toBeNull();
    expect(sanitizeUrl('//cdn.example.com/a.png')).toBe('https://cdn.example.com/a.png');
    expect(sanitizeUrl('//cdn.example.com/a.png', 'src')).toBe('https://cdn.example.com/a.png');
  });
});

describe('sanitizeHtml', () => {
  it('returns an empty string for empty or whitespace-only input', () => {
    expect(sanitizeHtml(null)).toBe('');
    expect(sanitizeHtml(undefined)).toBe('');
    expect(sanitizeHtml('')).toBe('');
    expect(sanitizeHtml('   \n  ')).toBe('');
  });

  it('preserves the allowed formatting tags', () => {
    const input =
      '<h2>Heading</h2><h3>Subheading</h3>' +
      '<p>A <strong>bold</strong> and <em>italic</em> word.</p>' +
      '<ul><li>one</li><li>two</li></ul>' +
      '<ol><li>first</li><li>second</li></ol>' +
      '<blockquote><p>quoted</p></blockquote>' +
      '<pre><code>const x = 1;</code></pre>' +
      '<p>line<br>break</p><hr>';

    expect(sanitizeHtml(input)).toBe(input);
  });

  it('keeps safe link hrefs and removes unsafe schemes', () => {
    expect(sanitizeHtml('<a href="https://example.com/a?b=1&amp;c=2">https</a>'))
      .toBe('<a href="https://example.com/a?b=1&amp;c=2">https</a>');
    expect(sanitizeHtml('<a href="/relative/path">relative</a>'))
      .toBe('<a href="/relative/path">relative</a>');
    expect(sanitizeHtml('<a href="mailto:hi@example.com">mail</a>'))
      .toBe('<a href="mailto:hi@example.com">mail</a>');

    expect(sanitizeHtml('<a href="javascript:alert(1)" onclick="alert(1)">bad</a>'))
      .toBe('<a>bad</a>');
    expect(sanitizeHtml('<a href="data:text/html;base64,PHNjcmlwdD4=">bad</a>'))
      .toBe('<a>bad</a>');
    expect(sanitizeHtml('<a href="data:image/svg+xml;base64,PHN2Zz4=">bad</a>'))
      .toBe('<a>bad</a>');
    expect(sanitizeHtml('<a href="vbscript:msgbox(1)">bad</a>'))
      .toBe('<a>bad</a>');
    expect(sanitizeHtml('<a href="file:///etc/passwd">bad</a>'))
      .toBe('<a>bad</a>');
  });

  it('only allows known target values and forces rel on target="_blank" links', () => {
    expect(sanitizeHtml('<a href="https://x.test" target="_blank">x</a>'))
      .toBe('<a href="https://x.test" target="_blank" rel="noopener noreferrer">x</a>');
    expect(sanitizeHtml('<a href="https://x.test" target="_blank" rel="nofollow external">x</a>'))
      .toBe('<a href="https://x.test" target="_blank" rel="nofollow external noopener noreferrer">x</a>');
    expect(sanitizeHtml('<a href="https://x.test" target="_self">x</a>'))
      .toBe('<a href="https://x.test" target="_self">x</a>');
    expect(sanitizeHtml('<a href="https://x.test" target="_top">x</a>'))
      .toBe('<a href="https://x.test">x</a>');
  });

  it('keeps safe image src/alt, normalises numeric attributes and adds lazy loading', () => {
    expect(sanitizeHtml('<img src="https://x.test/a.png" alt="A picture" width="120" height="80" loading="eager">'))
      .toBe('<img src="https://x.test/a.png" alt="A picture" width="120" height="80" loading="eager">');
    expect(sanitizeHtml('<img src="/a.png">'))
      .toBe('<img src="/a.png" alt="" loading="lazy">');
    expect(sanitizeHtml('<img src="/a.png" width="12px" alt="x">'))
      .toBe('<img src="/a.png" width="12" alt="x" loading="lazy">');
    expect(sanitizeHtml('<img src="data:image/png;base64,AAAA" alt="p">'))
      .toBe('<img src="data:image/png;base64,AAAA" alt="p" loading="lazy">');
  });

  it('drops images with an unsafe or missing src and strips their event handlers', () => {
    expect(sanitizeHtml('<img src="javascript:alert(1)" alt="x">')).toBe('');
    expect(sanitizeHtml('<img src="data:image/svg+xml;base64,PHN2Zz4=" alt="x">')).toBe('');
    expect(sanitizeHtml('<img alt="no source">')).toBe('');
    expect(sanitizeHtml('<img src="/a.png" alt="x" onerror="bad()" style="x">'))
      .toBe('<img src="/a.png" alt="x" loading="lazy">');
  });

  it('drops dangerous elements together with their content', () => {
    const input =
      '<script>alert(1)</script>' +
      '<style>body{}</style>' +
      '<iframe src="https://evil.test"></iframe>' +
      '<object data="x"></object><embed src="x">' +
      '<svg><circle r="5"></circle></svg>' +
      '<math><mi>x</mi></math>' +
      '<form><input value="x"><button>go</button></form>' +
      '<p>kept</p>';

    expect(sanitizeHtml(input)).toBe('<p>kept</p>');
  });

  it('drops event handlers and attributes that are not allowlisted', () => {
    expect(sanitizeHtml('<p id="x" class="c" style="color:red" onclick="bad()" data-x="1">safe</p>'))
      .toBe('<p>safe</p>');
    expect(sanitizeHtml('<a href="https://x.test" onclick="bad()" style="x" id="a">x</a>'))
      .toBe('<a href="https://x.test">x</a>');
  });

  it('decodes entities through the parser but re-escapes them as text', () => {
    expect(sanitizeHtml('<p>&lt;script&gt;alert(1)&lt;/script&gt; &amp; &#39;quoted&#39; &quot;x&quot;</p>'))
      .toBe('<p>&lt;script&gt;alert(1)&lt;/script&gt; &amp; &#39;quoted&#39; &quot;x&quot;</p>');
    expect(sanitizeHtml('<p>&#60;img src=x onerror=alert(1)&#62;</p>'))
      .toBe('<p>&lt;img src=x onerror=alert(1)&gt;</p>');
  });

  it('escapes plain text instead of treating it as markup', () => {
    expect(sanitizeHtml('5 < 6 & 7 > 4 "quoted" \'single\''))
      .toBe('5 &lt; 6 &amp; 7 &gt; 4 &quot;quoted&quot; &#39;single&#39;');
  });

  it('handles malformed and unclosed tags without throwing', () => {
    expect(() => sanitizeHtml('<p><strong>unclosed')).not.toThrow();
    expect(sanitizeHtml('<p><strong>unclosed')).toBe('<p><strong>unclosed</strong></p>');
    expect(() => sanitizeHtml('</div><p>x</p><img src=')).not.toThrow();
    expect(() => sanitizeHtml('<a href="javascript:"><p>broken')).not.toThrow();
  });

  it('removes empty paragraphs', () => {
    expect(sanitizeHtml('<p></p><p>  </p>\n<p>text</p>')).toBe('<p>text</p>');
  });
});
