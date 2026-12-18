# prakashrabidas.in

Personal portfolio and art gallery of **Prakash** — Principal Software Engineer at UKG.

## Pages

| Path | Description |
| --- | --- |
| `index.html` | Main portfolio: hero, services, about, experience tabs, artwork preview, FAQ, contact |
| `gallery/index.html` | Full art gallery with category filtering and lightbox |
| `resume/index.html` | Resume preview with embedded PDF and download option |
| `404-page/index.html` | Branded 404 page |

## Structure

```text
├── index.html
├── 404-page/index.html
├── gallery/index.html
├── resume/index.html
├── css/
│   ├── style.css      # shared design system + main page
│   ├── gallery.css    # gallery-specific styles
│   ├── resume.css     # resume preview page styles
│   └── 404.css        # 404-specific styles
├── js/
│   ├── main.js        # nav, reveal, counters, tabs, lightbox
│   └── gallery.js     # artwork filtering
├── images/
│   ├── about.jpg
│   ├── exp_icon/      # company & school logos
│   ├── favicon_io/    # icons + web manifest
│   └── gallery/       # full-resolution artworks + optimized thumbs/
├── robots.txt
└── sitemap.xml
```

## Local development

No build step or dependencies are required — it's plain HTML, CSS and vanilla JavaScript.

```bash
python3 -m http.server 8765
# open http://localhost:8765/
```

## Design

- **Fonts:** Antonio (display) + Inter (body) via Google Fonts
- **Accent:** `#5b62d6`
- **Features:** editorial hero with portrait, dark/light mode toggle with saved preference, intro preloader, masked hero reveal, custom magnetic cursor, magnetic buttons, 3D card tilt, scroll progress bar, hero glow + portrait parallax, giant editorial marquee, scroll reveals, animated counters, tabbed experience, accessible tabs, filterable gallery, keyboard-friendly lightbox, reduced-motion support
- **Motion:** pure CSS + vanilla JS, no animation libraries; all motion effects (preloader, cursor, tilt, parallax, marquee) automatically disabled for `prefers-reduced-motion` and touch devices
