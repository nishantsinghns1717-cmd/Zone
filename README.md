# ZONE — Elevated Cannabis

A cinematic, scroll-driven website for the ZONE cannabis brand, built with plain HTML, CSS and JavaScript.

## What's on the page (in scroll order)

1. **Age gate:** a 000 → 100% loading count while a particle sphere forms, then "Are you 21 or older?". It's asked on every new visit; only a reload of the same tab after "yes" skips it.
2. **Hero:** the ZONE logo, with its target "O" made of three glossy 3D rings in orange, cream and blue. On scroll the letters break apart and the rings spin free.
3. **Story:** a pinned section with packaging, a big outline "ZONE" and slider dots.
4. **Immersive 3D:** the rings spin to the centre and the camera pushes in, with three captions.
5. **Grow chapter:** a 3D cannabis plant grows from seed to harvest (Week 00–12), then a bud close-up, an amber flash and a glowing DNA helix.
6. **Lab:** a flickering grid of test readings that lights up around the cursor.
7. **Product drop:** filterable, draggable cards with 3D tilt, a favourite button and "Add to bag".
8. **Marquee, stats, newsletter, footer** and a budtender chat bubble.

## Files

| File | What it does |
|---|---|
| `index.html` | Page structure and the ZONE logo shapes |
| `css/style.css` | All styles; brand colours are the variables at the top |
| `js/gate.js` | Age gate, loader and particle sphere |
| `js/scene.js` | Fixed 3D stage: target rings, ribbon, floating rings |
| `js/grow.js` | Grow chapter: plant, buds, DNA helix |
| `js/lab.js` | Lab grid |
| `js/main.js` | Smooth scroll, scroll animation, products, cart, chat |
| `assets/` | Packaging artwork (SVG). Replace these with your real product photos |

## Editing

- **Products:** edit the `PRODUCTS` list at the top of `js/main.js` (name, category, strain type, THC, price, image).
- **Colours:** change `--orange`, `--blue`, `--gray` and `--cream` at the top of `css/style.css`.
- **Packaging photos:** drop your files into `assets/` and point the `img` paths in `PRODUCTS` (and in `index.html` for the hero jar and story pouches) at them.
- **Fonts:** headings use Archivo and Inter as free stand-ins for Coolvetica and Swiss 721. If you have licensed `.woff2` web fonts, add them with `@font-face` and update `--f-display` / `--f-body`.

All product names, strains, THC numbers, prices and the stats are samples. Replace them before going live, and check that the lab-testing claim is true for ZONE.

## Running locally

Open `index.html` through any static server, for example:

```bash
npx serve .
```

The libraries (three.js r128, GSAP 3.12 + ScrollTrigger, Lenis) load from public CDNs, so no build step is needed. To host it, upload the folder to any static host (GitHub Pages, Netlify, Vercel or cPanel).
