# prakashrabidas.in

Personal portfolio, writing and art gallery of **Prakash** — Principal Software Engineer at UKG.

## Pages

| Path | Description |
| --- | --- |
| `index.html` | Main portfolio: hero, services, about, experience tabs, artwork preview, writing preview, FAQ, contact |
| `blogs/index.html` | Writing home: featured essay, category filters, search and essay grid |
| `blogs/category/<category>/index.html` | Category pages for Culture & Spirituality, Technology and India & World |
| `blogs/<slug>/index.html` | Static essay pages with table of contents, share buttons, related essays and schema |
| `gallery/index.html` | Full art gallery with category filtering and lightbox |
| `resume/index.html` | Resume preview with embedded PDF and download option |
| `404.html` | Root 404 page with root-absolute asset paths (auto-served by static hosts) |
| `404-page/index.html` | Existing relative-path 404 page kept for compatibility |

## Structure

```text
├── index.html
├── 404.html
├── 404-page/index.html
├── CNAME                 # www.prakashrabidas.in (GitHub Pages custom domain)
├── .nojekyll             # serve files as-is without Jekyll processing
├── gallery/index.html
├── resume/index.html
├── resume/Prakash-Resume.pdf
├── blogs/
│   ├── index.html          # listing with filters + search (static, no backend)
│   ├── feed.xml            # RSS feed
│   ├── category/           # culture-spirituality, technology, india-world
│   └── <slug>/index.html   # eight static essays (draft label)
├── css/
│   ├── style.css      # shared design system + main page
│   ├── blogs.css      # writing preview, listing, category and essay styles
│   ├── gallery.css    # gallery-specific styles
│   ├── resume.css     # resume preview page styles
│   └── 404.css        # 404-specific styles
├── js/
│   ├── main.js        # nav, theme, motion, reveal, counters, tabs, lightbox, transitions
│   ├── hero-particles.js # hero wordmark particle scatter on pointer sweep
│   ├── blogs.js       # filter/search, URL sync, share buttons, TOC highlight
│   └── gallery.js     # artwork filtering with animated card entrance
├── fonts/
│   ├── antonio-latin.woff2   # self-hosted variable font (display)
│   ├── inter-latin.woff2     # self-hosted variable font (body)
│   └── OFL-*.txt             # SIL Open Font License texts
├── images/
│   ├── about.jpg / about.webp / about.avif
│   ├── me-home.jpeg / me-home.webp
│   ├── exp_icon/      # company & school logos
│   ├── favicon_io/    # icons + web manifest
│   └── gallery/       # full-size artworks (.jpg + .webp) + optimized thumbs/ (.jpg + .webp + .avif)
├── robots.txt
└── sitemap.xml
```

## Writing / blogs

The blog is fully static — no database, backend or CMS. Filtering and search run in the browser with vanilla JavaScript, and filter state is synced to `?category=` so filtered views can be shared. Category pages are standalone HTML files for SEO, and every essay has its own page with a table of contents, reading progress, share buttons, previous/next navigation, related essays, Open Graph/Twitter metadata and `BlogPosting` JSON-LD. Draft labels are included in the markup and can be removed as essays are approved.

## Local development

No build step or dependencies are required — it's plain HTML, CSS and vanilla JavaScript.

```bash
python3 -m http.server 8765
# open http://localhost:8765/
```

## Performance & assets

- **Self-hosted fonts:** Antonio (display) and Inter (body) are served from `fonts/` as latin variable WOFF2 subsets (SIL OFL 1.1), preloaded with `crossorigin` and declared with `font-display: swap`. No third-party font requests are made.
- **Responsive images:** the hero portrait is a 720×960 WebP (31 KB, down from a 2 MB JPEG) with a compressed JPEG fallback and `fetchpriority="high"` + `<link rel="preload">`; the About portrait is served as AVIF (63 KB) / WebP (72 KB) with a 170 KB JPEG fallback. Gallery thumbnails use `<picture>` with AVIF + WebP + optimized JPEG; full artwork lightbox images use WebP with a JPEG fallback (dimensions capped at 2000 px). All `<img>` tags keep intrinsic `width`/`height` to avoid layout shift and use `loading="lazy" decoding="async"` below the fold.
- **Lean loading:** page-specific CSS/JS only, deferred local scripts in `<head>` for early fetch, inline pre-paint theme script to avoid a flash, mobile/touch devices skip the desktop intro preloader and hero particle canvas, and the resume PDF preview loads lazily. Images are pre-optimized in the repository; there is no runtime image transformation or build pipeline.
- **Resume:** `resume/Prakash-Resume.pdf` is a 2-page, A4 text-based PDF (about 160 KB) matching the portfolio's roles, education (including M.A. Political Science, IGNOU) and volunteering. Contact details are limited to email, website, LinkedIn and GitHub — no phone number.
- **Blogs:** the listing filter/search includes the featured essay, keeps counts accurate and syncs `?category=`; all essay pages and category pages remain static HTML.

## Design

- **Fonts:** Antonio (display) + Inter (body), self-hosted in `fonts/` (see `fonts/OFL-*.txt` for licenses)
- **Accent:** `#5b62d6`
- **Features:** editorial hero with portrait, interactive particle wordmark (`SOFTWARE` / `ENGINEER` scatter on pointer sweep and drift back), dark/light mode toggle with saved preference, intro preloader, masked hero reveal, custom magnetic cursor, magnetic buttons, 3D card tilt, scroll progress bar, hero glow + portrait/scroll drift, giant editorial marquee, scroll reveals, split-word heading reveals, page transition curtain, animated counters, tabbed experience, accessible tabs, filterable gallery with animated card entrance and lightbox transitions, smooth FAQ accordion, blog filters/search with animated card entrance, essay TOC highlighting and share actions, reduced-motion support
- **Layout:** on desktop the home story sections (Hero, Services, About, Experience, Gallery, Writing, FAQ, Contact) each fit one viewport below the sticky header with proximity scroll-snap; the experience timeline scrolls inside its panel. Mobile and tablet keep natural document flow.
- **Motion:** pure CSS + vanilla JS, no animation libraries; all motion effects (preloader, cursor, tilt, parallax, marquee, split titles, page transitions, hero particle wordmark) automatically disabled for `prefers-reduced-motion` and touch-specific effects disabled on touch devices. The hero wordmark renders static text for layout, SEO and accessibility; the particle canvas takes over only on fine-pointer devices after fonts and the intro reveal settle, and falls back to the DOM text otherwise.

## Deployment

The site is fully static and deploys as-is from the repository root — no build command, server runtime or environment variables.

- **GitHub Pages:** `CNAME` points to `www.prakashrabidas.in`, `.nojekyll` disables Jekyll processing, and `404.html` is served automatically for missing paths. HTTPS can be enforced from the repository Pages settings.
- **Other static hosts (Netlify, Cloudflare Pages, Vercel static, S3/CloudFront, etc.):** use the repository root as the publish directory; configure the custom domain `www.prakashrabidas.in` and a 404 fallback to `/404.html`. Root-absolute asset paths in `404.html` work on any host at the domain root.
- **Post-deploy checks:** load `/`, `/gallery/index.html`, `/blogs/index.html`, an essay page, `/resume/index.html` and a missing path; verify dark-mode persistence, gallery filters/lightbox, blog filter/search and the resume preview/download. `sitemap.xml`, `robots.txt` and `blogs/feed.xml` reference the production domain and should be re-checked whenever new pages or essays are added.
- **Analytics:** Google Analytics `G-FFJ14QM7T8` is loaded asynchronously on all pages.
