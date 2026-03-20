# Static assets (`web/assets/`)

## `icons/` — Brand (PNG)

| File | Use |
|------|-----|
| `logo_transparent.png` | Header on all pages (`index`, `contacto`, `blog`, `post`). |
| `logo_long.png` | Horizontal variant for footer or other blocks. |
| `logo_white.png` | Light variant for dark backgrounds. |

Site-relative paths: `assets/icons/...`.

## `img/` — Photography and backgrounds

| File | Use |
|------|-----|
| `hero-bg.jpg` | Hero background (city / infrastructure). |
| `service-design.jpg` … `service-supervision.jpg` | Service blocks (image + text split). |
| `bim-band.jpg` | Full-width BIM band. |
| `pillar-1.jpg` … `pillar-3.jpg` | “Pillar” cards in the dark section. |
| `story-split.jpg` | Story / history split block. |
| `project-01.jpg` … `project-10.jpg` | Featured project thumbnails (`main.js`). |

Construction photos are from **Unsplash** (Unsplash License). Replace with your own photography while keeping filenames if you want to avoid CSS/HTML changes.

**Note:** `hero-bg.jpg`, `bim-band.jpg`, and `pillar-1.jpg` may be local stand-ins if the original download failed.

Paths: `assets/img/...` (referenced from `styles.css` and `main.js`).
