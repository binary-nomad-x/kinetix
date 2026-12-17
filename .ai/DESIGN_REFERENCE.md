# DESIGN_REFERENCE

## Source inspection

Re-inspected the live The Hacker News (THN) homepage CSS (`:root` and list/article rules) and compared against the Kinetix blog implementation. Values below describe layout/style only. No THN content or branding is copied.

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
| Surface | `#ffffff` | `.menu`, cards/backgrounds |
| Selection | `#ffdb4d` | `::selection` |

Header uses a 45deg gradient: brand dark 10%, primary 35%, brand dark 90%. The menu bar is white (`#fff`) with `1px solid var(--border-color)`, `height: 46px`, `font-size: 14px`.

### Typography

- Font stack: `"Roboto", -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif`.
- Body: `15px / 26px`, weight `400`.
- Home story title: `17px / 27px`, weight `700` (`.home-title`).
- Home story description: `13px / 21px`, secondary, 2-line clamp (`.home-desc`).
- Story meta: `12px` secondary text.
- Main story title: `22px / 34px`, weight `700`; page title: `35px / 45px`, weight `900`.
- Article headings: h2 `22px / 34px`, h3 `20px / 32px`, h4 `18px / 30px`, weight `900`.
- Popular sidebar item: `13px / 21px`, weight `500`.
- Pager link: `14px`, weight `500`.

### Spacing and layout

- Max width: `1152px` (`.logo-area`, `.menu-box`, `.footer-box`, `.main-box`).
- Main/side split: left content `calc(100% - 300px)`, right sidebar `300px`.
- Story image: `34.51%` width (~250px in the content column), radius `4px`.
- Story block spacing: `16px 8px 0` / `24px` vertical rhythm; separators `1px solid var(--border-color)`.
- Nav row: `46px` height, item padding `0 20px`.
- Article body max width: `766px`.

### Borders and decoration

- Standard separator: `1px solid var(--border-color)`.
- Small radii only: `4px` (images/inputs/buttons), `8px` (callouts).
- Cards are flat (no elevated card shadow). Hover is underline/color shift, not lift.
- Pager uses Older/Newer style navigation.

## THN -> Kinetix component map

| THN element | Kinetix owner | Migration intent |
| --- | --- | --- |
| `.header` / `.logo-box` / `.menu` | `blog-layout.component.*` | White logo bar above a dark-navy uppercase category nav (Kinetix identity), responsive collapse retained. |
| `.main-box`, `.left-box`, sidebar | `blog-layout.component.css` | Centered ~1150px container with main column + ~300px sidebar. |
| `.home-img`, `.home-title`, `.home-desc`, story meta | `post-card.component.*` | Left thumb (~250px), bold navy title, icon date/author meta, 2-line excerpt, 1px separators. |
| `.item-label`, post meta | `post-meta.component.*` | Gray meta row with date, author, reading time, views. |
| `.label-name` | facet/archive headings | "Category - X" / section heading with rule. |
| `.blog-pager` | `shared/components/pagination` + blog page usage | Older/Newer pagination; behavior unchanged. |
| Popular/sidebar widgets | `blog-layout` sidebar | Popular Stories with small thumbs, newsletter box, tags cloud using existing newsletter flow. |
| `.articlebody`, story title | `post-detail.page.*` + `.rich-content` | Kicker, large title, meta/share, hero image, long-form typography, tags, related posts, comments. |
| Footer | `blog-layout` footer | Dark multi-column footer. |

## Kinetix blog tokens

The THN palette above is the source of truth for spacing, type scale and neutrals. Kinetix keeps its own identity: navy nav/footer (`#0f172a`) instead of THN purple, with THN blue `#4B5AEF` as the link accent. Tokens are encoded as `--kx-blog-*` variables in `src/styles/styles.css` and mirrored in `tailwind.config.js` under `theme.extend.colors.blog`.

Global form fields also use these tokens (`--kx-form-*`) for consistent 44px controls, 1px borders, 4px radius, blue focus ring, visible labels, and red error states.
