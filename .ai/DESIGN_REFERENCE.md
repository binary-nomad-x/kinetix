# DESIGN_REFERENCE

## Source inspection

Consulted the live The Hacker News (THN) homepage, `/search/label/Malware`, an archive page, and the article `https://thehackernews.com/2026/12/php-patches-four-potential-rce-flaws.html`. Values below were read from the live `:root` block and component rules in the page CSS; they describe layout/style only. No THN content or branding is copied.

## Extracted THN tokens (live CSS)

### Palette

| Token | Value | Live source |
| --- | --- | --- |
| Brand primary | `#3B35AE` | `--brand-primary` |
| Brand dark | `#2e298c` | `--brand-dark` |
| Page background | `#F4F6FB` | `--background` |
| Heading text | `#34343D` | `--text-heading` |
| Secondary text | `#525260` | `--text-secondary` |
| Article text | `#40404A` | `--articletext-color` |
| Text on brand | `#9BB2FF` | `--text-on-brand` |
| Border | `#DCE2F1` | `--border-color` |
| Link | `#4B5AEF` | `--link-color` |
| Surface | `#ffffff` | `.main`, `.menu` |
| Selection | `#ffdb4d` | `::selection` |

Header background is a 45° gradient: brand dark 10%, primary 35%, brand dark 90%. The nav row itself is white with `1px solid var(--border-color)`.

### Typography

- Font stack: `"Roboto", -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif` (`body, html`).
- Body: `15px / 26px`, weight `400`.
- Home story title: `17px / 27px`, weight `700`.
- Home story description: `13px / 21px`, secondary; 3-line clamp.
- Item label: `11px`; category label: `20px`, weight `900`.
- Main story title: `22px / 34px`, weight `700`; page title: `35px / 45px`, weight `900`.
- Post meta: `12px / 40px`, secondary; author links inherit secondary.
- Article headings: h2 `22px / 34px`, h3 `20px / 32px`, h4 `18px / 30px`, weight `900`; body copy uses `max-width: 80ch` with `24px 0` paragraph margins.
- Popular sidebar item: `13px / 21px`, weight `500`, 3-line clamp.
- Pager link: `14px`, weight `500`.

### Spacing and layout

- Content max width `1152px` with `0 24px` horizontal padding; article column max `766px`.
- Main column padding `24px 0 0`; body-post bottom margin `24px`.
- Story thumbnail and copy: `16px 8px 0`; category label `0 24px 24px` with `0 0 8px` padding.
- Article separator bottom margin `24px`; sidebar `28px 0 15px`; pager bottom margin `24px`; newsletter box padding `24px`.
- Nav row height `46px`, items `0 20px`, line-height `46px`.

### Borders and decoration

- Standard separator: `1px solid var(--border-color)`.
- Small radii only: `4px` on images, search input and buttons; `8px` on summary callouts; `0` on main story cards.
- Cards are flat: no card border radius or drop shadow. Hover feedback is underline or small translate on links, not elevated cards.
- Dotted/arrow meta line uses a clock glyph; date and category render inline with meta text.

## THN → Kinetix component map

| THN element | Kinetix owner | Migration intent |
| --- | --- | --- |
| `.header` / `.logo-box` / `.menu` | `blog-layout.component.*` | White logo bar above a category navbar; responsive collapse retained. |
| `.top-bar-box`, `.main-box`, `.left-box`, `.rightbx` | `blog-layout.component.css` shell grid | Centered ~1150px container with main column + ~300px sidebar. |
| `.body-post`, `.story-link`, `.home-img`, `.home-title`, `.home-desc` | `post-card.component.*` | Rectangular thumbnail left, bold navy title, date/author meta, 2-line excerpt, thin separator. |
| `.item-label`, `.postmeta` | `post-meta.component.*` | Gray meta row with date, author, reading time, views. |
| `.label-name` | facet/archive headings | "Category — X" style heading with underline rule. |
| `.blog-pager` | `app-pagination` usage in blog pages | Older/Newer paging chrome; component behavior unchanged. |
| `.side-pop-image`, `.pop-desc`, `.email-box`, `.show-more-btn` | new blog sidebar in `blog-layout` | Popular posts by views, newsletter box, tags cloud. Uses existing `NewsletterFormComponent` flow. |
| `.articlebody`, `.story-title`, `.static_title` | `post-detail.page.*` + global `.rich-content` | Kicker, large title, author/date meta, share row, image, long-form typography, tags, related posts, comments. |
| `.sharebelow` | `post-detail` share row | Restyled horizontal share buttons; same URLs/copy-link behavior. |
| `.footer-boxh4`, `.wrap` | `blog-layout` site footer | Dark navy multi-column footer. |

## Kinetix blog tokens

The THN palette above is the source of truth for spacing, type scale and neutrals. Kinetix keeps its own identity: navy nav/footer (`#0f172a`) instead of THN purple, and the extracted blue link (`#4B5AEF`) as the accent. These are encoded as `--kx-blog-*` CSS variables in `src/styles/styles.css` and mirrored in `tailwind.config.js` under `theme.extend.colors.blog`.
