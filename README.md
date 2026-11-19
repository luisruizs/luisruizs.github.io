# luisruizs.github.io

Personal resume site of Luis Manuel Ruiz, published with GitHub Pages at
<https://luisruizs.github.io>.

Static site: no build step, no dependencies to install. Edit the files and push
to `main`; GitHub Pages serves them directly.

## Structure

| Path | Purpose |
| --- | --- |
| `index.html` | The whole page: about, experience, education, skills, training, certifications, projects, QR |
| `css/styles.css` | Bootstrap 5 + the Start Bootstrap *Resume* theme, plus local tweaks |
| `js/scripts.js` | Scrollspy and mobile navbar behaviour |
| `assets/img/` | Images. Page previews are animated WebP, `profile.jpg`/`Thumbnail.jpg` are the portrait, `og-image.jpg` is the 1200x630 social card, `icon-*` are the PWA icons generated from `424x424.png` |
| `manifest.json` | Web app manifest (installable PWA) |
| `pwabuilder-sw.js` | Service worker: network-first HTML, stale-while-revalidate for scripts, styles, images and fonts |

## Conventions

- Images shown inside the page must use `loading="lazy" decoding="async"` and declare `width`/`height`
  so the layout does not shift.
- External links open in a new tab with `rel="noopener noreferrer"`.
- Decorative icons carry `aria-hidden="true"`; icon-only links carry an `aria-label`.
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
