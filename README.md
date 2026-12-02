# luisruizs.github.io

Personal resume site of Luis Manuel Ruiz, published with GitHub Pages at
<https://luisruizs.github.io>.

Static site: no build step, no dependencies to install. Edit the files and push
to `main`; GitHub Pages serves them directly.

## Structure

| Path | Purpose |
| --- | --- |
| `index.html` | The whole page: about, experience, education, skills, training, certifications, languages, projects, QR |
| `css/base.css` | Base layer: reset, typography, navbar and the handful of utilities the markup uses. Replaces Bootstrap |
| `css/site.css` | Presentation layer: dark sidebar, section rules, role rows with dates, skill and certification grids |
| `css/print.css` | Print layout: single column, no sidebar, portrait top right, expanded link targets, A4 margins |
| `css/fonts.css` | `@font-face` rules for the two self-hosted families (latin subset) |
| `js/scripts.js` | Scrollspy (native `scroll-target-group` with an IntersectionObserver fallback), mobile menu, print button and theme toggle. No framework |
| `assets/fonts/` | Self-hosted woff2 files: Muli (regular + italic) and Saira Extra Condensed 700 |
| `assets/img/` | Images. `Weather-*.webp` are the four sizes of the animated project preview, `profile.jpg`/`Thumbnail.jpg` are the portrait, `og-image.jpg` is the 1200x630 social card, `icon-*` are the PWA icons generated from `424x424.png` |
| `manifest.json` | Web app manifest (installable PWA) |
| `pwabuilder-sw.js` | Service worker without dependencies: network-first for HTML, CSS and JS, stale-while-revalidate for images and fonts; cache names carry a version suffix |

## Content sources

The CV mirrors the public LinkedIn profile (<https://www.linkedin.com/in/luisruizs>):
experience, certifications, languages, the OIQ licence and the recommendations come
from there. Certifications are kept after they expire, with their expiry date shown.

Projects are only listed while the site they link to is live. A dead site is removed
rather than left pointing nowhere.

## Conventions

- Images shown inside the page must use `loading="lazy" decoding="async"` and declare `width`/`height`
  so the layout does not shift.
- Images that render above ~150 px use `srcset` + `sizes` instead of one oversized file.
- Icons are inline SVG from the sprite at the top of `index.html`; do not reintroduce an icon-font
  JavaScript bundle.
- Fonts are self-hosted woff2 (latin subset) declared in `css/fonts.css`; only the faces used above
  the fold are preloaded.
- External links open in a new tab with `rel="noopener noreferrer"`.
- Decorative icons carry `aria-hidden="true"`; icon-only links carry an `aria-label`.
- The first focusable element is the "Skip to content" link; fragment targets carry `tabindex="-1"` so
  the sidebar links move focus into the section, and `aria-current` mirrors the scrollspy's `.active`.
- Section ids are lowercase and match the sidebar anchors.
- No framework CSS: new rules go in `base.css` (structural, shared) or `site.css` (the look of this page).
- The page ships a `Content-Security-Policy` meta. The theme script in `<head>` is allowed by its
  sha256 hash: if that script changes, recompute the hash or the theme stops applying.
- Colours live in the `:root` tokens of `css/site.css` as `light-dark()` pairs; the toggle writes
  `data-theme` on `<html>` and stores it in `localStorage`. With no stored choice the page follows
  `prefers-color-scheme`, so no colour should be hardcoded outside those tokens.
- Animated previews are WebP, not GIF, and ship at four widths so `srcset` picks one
  (`Weather-144.webp` … `Weather-544.webp`). To rebuild them, re-encode from the widest one while
  preserving the per-frame durations: PIL writes no duration by default, so read the durations from
  the RIFF `ANMF` chunks first.

```python
import struct
from PIL import Image

src = "assets/img/Weather-544.webp"
data = open(src, "rb").read()
durations, off = [], 12
while off + 8 <= len(data):
    tag, size = data[off:off + 4], struct.unpack("<I", data[off + 4:off + 8])[0]
    if tag == b"ANMF":
        p = off + 8
        durations.append(data[p + 12] | data[p + 13] << 8 | data[p + 14] << 16)
    off += 8 + size + (size & 1)

im = Image.open(src)
frames = [im.seek(i) or im.convert("RGB") for i in range(im.n_frames)]
for width in (144, 288, 432, 544):
    height = round(im.height * width / im.width)
    scaled = [f.resize((width, height), Image.LANCZOS) for f in frames]
    scaled[0].save(f"assets/img/Weather-{width}.webp", save_all=True, append_images=scaled[1:],
                   duration=durations, loop=0, quality=55, method=6)
```

## Local preview

```powershell
python -m http.server 8000
```

Then open <http://localhost:8000>.

## License

MIT, see [LICENSE](LICENSE).
