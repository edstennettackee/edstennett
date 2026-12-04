# Full SEO Audit — edstennett.com

**Audited:** 4 Dec 2026
**Scope:** all 24 built pages (home, blog index + 10 posts, portfolio index + 7 case studies, contact, 2 legal, 404), plus the live site headers, robots.txt and sitemap
**Method:** production Jekyll build (`JEKYLL_ENV=production`) crawled with a custom script, source review of layouts/includes/config, and live `curl` checks. The skill's `fetch_page.py` isn't installed, so I did not use it.

> **Not measured:** Core Web Vitals. The PageSpeed Insights API returned a quota error, so the performance section is an estimate from code and asset weights. Re-run at https://pagespeed.web.dev/ for real LCP/INP/CLS numbers.
>
> **Working-tree note:** `_config.yml`, `index.html`, `pages/contact.html` and `_sass/components/_forms.scss` have uncommitted edits (the Nomio copy and a new FormSubmit contact form). This audit reflects those edits. The live site still serves the old "marketing lead at Seenit" copy, so the live site and this audit differ on homepage text until those changes ship.

---

## Executive summary

**Business type detected:** personal portfolio and blog for a marketing professional (Jekyll on CloudCannon, behind Cloudflare).

### SEO Health Score: **58 / 100**

| Category | Weight | Score | Weighted |
|---|---|---|---|
| Technical SEO | 25% | 65 | 16.3 |
| Content Quality | 25% | 58 | 14.5 |
| On-Page SEO | 20% | 62 | 12.4 |
| Schema / Structured Data | 10% | 45 | 4.5 |
| Performance (CWV, estimated) | 10% | 55 | 5.5 |
| Images | 5% | 40 | 2.0 |
| AI Search Readiness | 5% | 50 | 2.5 |
| **Total** | | | **57.7 → 58** |

The foundations are sound: HTTPS, www and http redirects, canonicals on every page, a sitemap, `jekyll-seo-tag`, one H1 per page, and strong case-study content. The score is held back by a few sitewide bugs (broken footer links, indexable 404 page, missing OG images), thin entity and schema signals, and a blog that hasn't been touched since 2019.

### Top 5 critical issues
1. **3 of the 4 footer blog links return 404 on every page**, so 24 pages carry them, and Google sees them from all 24 pages. Live-confirmed.
2. **The 404 page is indexable, returns HTTP 200 at `/404/`, and is listed in `sitemap.xml`.** It's a soft-404 in the index. Its `<title>` is the 213-character site description.
3. **The 404 page's "Homepage" button links to `/resources/`**, which is itself a 404 (copy-pasted from another site).
4. **Two OG images don't exist.** `/assets/images/open_graph/og_blog.png` and `og_main.png` are referenced by the Blog and Portfolio index pages but missing from the repo. Social shares of both pages show no image.
5. **Portfolio case studies have no `date`**, so jekyll-seo-tag emits `datePublished` and `dateModified` as the build timestamp and the sitemap `lastmod` changes on every build. Google gets false freshness signals.

### Top 5 quick wins
1. Fix the 3 footer URLs in `_data/navigation.yml` (5 minutes).
2. Add `sitemap: false` and a `title` to `404.html`, and fix the button URL.
3. Add `author: Ed Stennett` (and a LinkedIn link) to `_config.yml` so BlogPosting schema gets an author and Person data.
4. Give the homepage a real title (`title: Ed Stennett – Head of Growth & Product Marketing`) instead of "Home".
5. Add alt text to the 51 images missing it (19 on the Seenit rebrand page alone).

---

## 1. Technical SEO — 65/100

### Passing
- HTTPS enforced. `http://` → 301 → `https://`. `www` → 307 → apex.
- Single canonical host. Canonical tag present and correct on all 24 pages (production build).
- `robots.txt` exists and points at the sitemap. No disallows.
- `sitemap.xml` is valid, absolute HTTPS URLs, 22 entries, no localhost URLs in production output.
- Legal pages correctly `noindex` and excluded from the sitemap (`sitemap: false` in collection defaults).
- `lang="en"` set. Viewport meta present. Static HTML, so fully crawlable with no JS rendering needed.
- Unknown URLs correctly return a real 404 status with the custom page.

### Issues

| # | Severity | Issue | Where |
|---|---|---|---|
| T1 | **Critical** | Footer links to `/blog/mike-posner-storytelling/`, `/blog/a-study-in-colour/`, `/blog/tusk-logo-design/` all 404 (live-verified). The real slugs are `mike-posner-and-the-power-of-storytelling`, `a-study-in-colour-finding-the-perfect-palette-for-user-interfaces`, `fibonacci-phi-and-the-golden-rules-of-logo-design`. | `_data/navigation.yml` footer_nav |
| T2 | **Critical** | `/404/` serves HTTP 200, is in the sitemap and has no `noindex`. Needs `sitemap: false` (the layout then adds `noindex`). | `404.html` |
| T3 | High | 404 page "Homepage" button → `/resources/` (404). Should be `/`. | `404.html` |
| T4 | High | `og:image` 404s on `/blog/` and `/portfolio/`: `/assets/images/open_graph/og_blog.png`, `og_main.png`. | `pages/blog.html`, `pages/portfolio.html` |
| T5 | Medium | No security headers on the live site: no HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options`/CSP. Set these via Cloudflare Transform Rules or CloudCannon headers. | Hosting |
| T6 | Medium | Trailing-slash and www redirects are **307** (temporary), not 301. Ask CloudCannon/Cloudflare to issue 301s, or add a Cloudflare redirect rule. | Hosting |
| T7 | Medium | Sitemap `lastmod` for the 7 portfolio pages and the static pages is the build time (no `date` in front matter). Not a trustworthy signal. | Case studies |
| T8 | Low | Favicon is a 16×16 PNG named `.ico` (`rel="icon" type="image/png"`). No `apple-touch-icon` or web manifest, although a 500×500 `siteicon.png` exists unused. | `default.html`, `favicon.ico` |
| T9 | Low | Duplicate/legacy `<META HTTP-EQUIV="Content-type">` alongside `<meta charset>`. Remove it. | `default.html` |
| T10 | Low | No hreflang. Fine for a single-language site. |  |
| T11 | Info | `future: true` publishes future-dated posts. Make sure that's intended. | `_config.yml` |

---

## 2. Content Quality — 58/100

### Strengths
- **Portfolio case studies are the best content on the site.** They run 880–1,350 words with a consistent TL;DR / Background / Execution / Delivery / Results / Learning structure, real outcomes ("2020 proved to be our best year ever"), and first-hand experience. That's strong E-E-A-T and very citable.
- Clear, unique titles and descriptions per page. No duplicate content.

### Issues

| # | Severity | Issue |
|---|---|---|
| C1 | High | **The blog is dormant.** The newest post is Jan 2019, 10 posts total, and the blog index still pitches a newsletter. Stale posts with the author described as "Product Designer" now conflict with the homepage ("Head of Growth at Nomio"). Either refresh or retitle the best 3–4 posts, add an "originally written in 2018" note, or consider noindex for the weakest. |
| C2 | High | **Thin posts:** `tusk-social-media` (~240 words total, mostly images, 53-char description) and `hello-world` (~365 words including nav/footer). These dilute site quality. Expand or noindex. |
| C3 | High | **Entity and author signals are weak.** No dedicated About page (it's a section on the home page), no author bio on posts, no LinkedIn or other profile links anywhere on the site, and no `author` in config. The only identity signal is the name in the H1. |
| C4 | High | **The header and footer logo is the Seenit logo** (`logo.svg`, alt "Seenit Logo") on a personal site whose current role is at Nomio. Alt text and branding mismatch confuse the "who is this site about" entity signal. |
| C5 | Medium | Portfolio index references "ACHiiVE" without introducing it, and has a typo ("each piece work shows"). The homepage says "I've build for clients" ("I've **built**"). |
| C6 | Medium | Case studies have no cross-links to each other or to related blog posts, so there are few internal paths between them. "Other posts you might like" on blog posts uses `sample: 3`, so related links are random per build and never case studies. |
| C7 | Medium | Contact page is ~80 words. Acceptable, but the meta description ("not actively looking to take on new clients") works against what visitors may want (hiring or employment enquiries). |
| C8 | Low | Missing `dateModified`/"last updated" on posts. For 2018–19 content on tech topics (e.g. password advice, iOS vs Android), visible dates plus update notes help trust. |

---

## 3. On-Page SEO — 62/100

### Titles (built, production)
- Format is `Page title | Ed Stennett`. Good.
- **Homepage title is `Home | Ed Stennett`.** It's the highest-value page and carries no keywords or role. (High)
- **404 title is 213 chars** (site description used as fallback). (High)
- Over ~60 chars: `A study in colour – finding the perfect palette…` (82) and `Three problems product teams face…` (88). Trailing periods in post titles (`…interfaces.`) look sloppy in SERPs. (Medium)

### Meta descriptions
- **16 of 24 exceed 160 chars** and will truncate: homepage (199), portfolio (245), Mike Posner (294), Cookie policy (318), uWork case study (338), and others. Only `tusk-social-media` is too short (53). Descriptions are mostly pasted from the first paragraph. Rewrite the ones on high-value pages to 140–155 chars. (Medium)

### Headings
- Exactly one H1 per page. Good. Hierarchy is clean (H1 → H2 → H3 on home).
- Blog index H1 "Some of my thoughts" and Portfolio H1 "Some of my latest work" carry no keywords. Low priority for a personal site, but consider "Marketing & product writing" / "Product marketing & brand case studies".
- Posts mostly have few or no H2s (7 of 10 only have "Other posts you might like" as an H2), so the body is one undivided wall of text. (Medium)

### Internal linking & anchors
- Every card uses the anchor text **"Read more"** (10 on the blog index, 3 on each post). Use the post title as the link text or `aria-label`. (Medium)
- The footer lists only 4 of 7 case studies and 4 of 10 posts (3 broken). Homepage doesn't link directly to any case study, only to `/portfolio/`. (Medium)
- Header nav "About" is an in-page anchor (`/#about`), so it can't rank as its own page. (see C3)

---

## 4. Schema / Structured Data — 45/100

What's emitted comes entirely from `jekyll-seo-tag` defaults:

| Page type | Emitted | Problem |
|---|---|---|
| Home | `WebSite` | Missing `Person` entity, `sameAs`, `jobTitle`; headline is "Home". |
| Blog posts | `BlogPosting` | **No `author`, no `publisher`.** `image` OK. |
| Case studies | `BlogPosting` | Wrong type (they're portfolio work, not blog posts) and **dates = build time**. |
| 404 | `WebPage` | Should not be emitted/indexed at all. |

### Recommendations
1. Add `author: {name: Ed Stennett}` plus `social: {name, links: [LinkedIn…]}` to `_config.yml`. jekyll-seo-tag then outputs `Person` and `sameAs`.
2. Add `date:` to each case study (the project's real date) and `seo: {type: CreativeWork}` (or `Article`) in `_portfolio` defaults.
3. Add a hand-written `Person` JSON-LD block on the homepage: name, jobTitle (Head of Growth), worksFor (Nomio), alumniOf/previous employer (Seenit), `sameAs`.
4. Add `BreadcrumbList` JSON-LD on blog and portfolio pages. The layouts already render a visual "Blog /" / "Portfolio /" breadcrumb, but with no markup.

---

## 5. Performance (estimated) — 55/100

Lab data was unavailable, so these are code-level findings:

- **Image weight is the main risk.** `assets/` is 47 MB across 104 JPG, 68 PNG and 3 GIF files, with **zero WebP/AVIF**. Largest: `18-07-18-tusk-mikey.jpg` 2.8 MB, two Tusk images at 1.7 MB each, `seenit-website-mockups.png` 1.4 MB, an animated GIF at 1.2 MB, plus about 20 files over 0.5 MB.
- **No width/height on images** (nearly all `<img>` tags), which risks CLS. Blog hero images (`_layouts/blog.html`) are the likely LCP element and are neither preloaded nor sized.
- Below-the-fold images use lazysizes. Good. But blog post feature images and in-body images are mostly eager-loaded, and lazysizes needs JS (an `async` script at the end of the body).
- `main.css` is 102 KB unminified, with a single render-blocking request. The font files are raw TTF/OTF (no WOFF2), and `font-display: swap` is set. Good.
- Third parties: HubSpot tracking script on every page, plus the HubSpot forms script on `/blog/`. Fine, but they affect INP/TBT on a low-interaction site.
- JS libraries in `assets/js/` (scrollmagic, glide, confetti, progressbar, jquery-lite, about 200 KB) are **not loaded** by the layouts, so they're dead weight in the repo, not on the wire.
- The live homepage HTML is about 17 KB. The edge cache is healthy (`cf-cache-status: HIT`, `s-maxage` 28 days).

---

## 6. Images — 40/100

- **51 images have no `alt` attribute at all** across 7 pages: Seenit rebrand 19, Tusk go-to-market 10, Tusk social media 7, uWork 6, Seenit app GTM 6, CRM migration 2, Stellar GTM 1.
- **19 images have `alt=""`**, including the **featured image on all 10 blog posts** (`_layouts/blog.html` hard-codes `alt=""`) and 5 on the rebrand case study. Empty alt is only right for decorative images, and these are content.
- Header and footer logo alt reads "Seenit Logo" (see C4).
- The blog layout puts the post's `page.image` straight into `<img>`, so there's no `alt` field. Add an `image_alt` front-matter field.
- No modern formats, no `srcset`/responsive sizes, no dimensions (see Performance).
- OG/Twitter images exist for most pages (good), except the 2 missing ones (T4).

---

## 7. AI Search Readiness — 50/100

- **Good:** the case studies' TL;DR sections, consistent H2 structure, concrete metrics and first-person ownership make them highly quotable.
- No `llms.txt`. Optional, low cost.
- Weak entity identity (no Person schema, no sameAs, no About page, no author on posts): AI systems cannot reliably tie the content to "Ed Stennett, Head of Growth at Nomio".
- Role and employer information is inconsistent across the site (home says Nomio, old posts say Seenit product designer, the logo is Seenit's, and live still says "marketing lead at Seenit").
- Robots.txt doesn't block any AI crawlers. Nothing to change unless you want to.
- Freshness: no visible updated dates on posts; the newest post is almost 8 years old.

---

## Method notes & limitations
- Crawl was against a production build in `/tmp`. Live site checked for headers, robots, sitemap, redirects and the broken links only, not re-crawled page by page.
- No Playwright screenshots (mobile/desktop visual check) were taken.
- Backlink, ranking and Search Console data weren't available. Check Search Console for Coverage → "Not found (404)" and "Soft 404" entries tied to T1/T2.
