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
| `404-page/index.html` | Branded 404 page |

## Structure

```text
├── index.html
├── 404-page/index.html
├── gallery/index.html
├── resume/index.html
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
├── images/
│   ├── about.jpg
│   ├── exp_icon/      # company & school logos
│   ├── favicon_io/    # icons + web manifest
│   └── gallery/       # full-resolution artworks + optimized thumbs/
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

## Design

- **Fonts:** Antonio (display) + Inter (body) via Google Fonts
- **Accent:** `#5b62d6`
- **Features:** editorial hero with portrait, interactive particle wordmark (`SOFTWARE` / `ENGINEER` scatter on pointer sweep and drift back), dark/light mode toggle with saved preference, intro preloader, masked hero reveal, custom magnetic cursor, magnetic buttons, 3D card tilt, scroll progress bar, hero glow + portrait/scroll drift, giant editorial marquee, scroll reveals, split-word heading reveals, page transition curtain, animated counters, tabbed experience, accessible tabs, filterable gallery with animated card entrance and lightbox transitions, smooth FAQ accordion, blog filters/search with animated card entrance, essay TOC highlighting and share actions, reduced-motion support
- **Layout:** on desktop the home story sections (Hero, Services, About, Experience, Gallery, Writing, FAQ, Contact) each fit one viewport below the sticky header with proximity scroll-snap; the experience timeline scrolls inside its panel. Mobile and tablet keep natural document flow.
- **Motion:** pure CSS + vanilla JS, no animation libraries; all motion effects (preloader, cursor, tilt, parallax, marquee, split titles, page transitions, hero particle wordmark) automatically disabled for `prefers-reduced-motion` and touch-specific effects disabled on touch devices. The hero wordmark renders static text for layout, SEO and accessibility; the particle canvas takes over only on fine-pointer devices after fonts and the intro reveal settle, and falls back to the DOM text otherwise.
