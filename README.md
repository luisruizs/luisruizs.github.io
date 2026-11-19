# luisruizs.github.io

Personal resume site of Luis Manuel Ruiz, published with GitHub Pages at
<https://luisruizs.github.io>.

Static site: no build step, no dependencies to install. Edit the files and push
to `main`; GitHub Pages serves them directly.

## Structure

| Path | Purpose |
| --- | --- |
| `index.html` | The whole page: about, experience, education, skills, training, certifications, languages, recommendations, projects, QR |
| `css/styles.css` | Bootstrap 5 + the Start Bootstrap *Resume* theme (vendored, avoid editing) |
| `css/site.css` | Presentation layer: dark sidebar, section rules, role rows with dates, skill and certification grids |
| `css/print.css` | Print layout: single column, no sidebar, portrait top right, expanded link targets, A4 margins |
| `js/scripts.js` | Scrollspy, mobile navbar behaviour and the print button |
| `assets/img/` | Images. `Weather.webp` is the animated project preview, `profile.jpg`/`Thumbnail.jpg` are the portrait, `og-image.jpg` is the 1200x630 social card, `icon-*` are the PWA icons generated from `424x424.png` |
| `manifest.json` | Web app manifest (installable PWA) |
| `pwabuilder-sw.js` | Service worker: network-first HTML, stale-while-revalidate for scripts, styles, images and fonts |

## Content sources

The CV mirrors the public LinkedIn profile (<https://www.linkedin.com/in/luisruizs>):
experience, certifications, languages, the OIQ licence and the recommendations come
from there. Certifications are kept after they expire, with their expiry date shown.

Projects are only listed while the site they link to is live. A dead site is removed
rather than left pointing nowhere.

## Conventions

- Images shown inside the page must use `loading="lazy" decoding="async"` and declare `width`/`height`
  so the layout does not shift.
- External links open in a new tab with `rel="noopener noreferrer"`.
- Decorative icons carry `aria-hidden="true"`; icon-only links carry an `aria-label`.
- Section ids are lowercase and match the sidebar anchors.
- Animated previews are WebP, not GIF. To convert a new recording:

```powershell
python -c "from PIL import Image, ImageSequence; im = Image.open('in.gif'); frames = [f.convert('RGB').resize((544, round(f.height * 544 / f.width)), Image.LANCZOS) for f in ImageSequence.Iterator(im)]; frames[0].save('assets/img/out.webp', save_all=True, append_images=frames[1:], quality=70, method=5, loop=0, duration=im.info.get('duration', 80))"
```

## Local preview

```powershell
python -m http.server 8000
```

Then open <http://localhost:8000>.

## License

MIT, see [LICENSE](LICENSE).
