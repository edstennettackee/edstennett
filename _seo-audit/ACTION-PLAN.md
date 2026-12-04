# SEO Action Plan — edstennett.com

> **Status 4 Dec 2026:** items ticked below are done in the working tree (not yet committed or deployed).
> Some were fixed by the in-progress redesign rather than by me (404 page, logo alt, OG images, favicon, legacy meta tag, footer Blog block, unused JS).
> **Still needs your input:** blog refresh decisions, `date` values on case studies (approximate, see note), and host-level headers and redirects. Images: JPG and PNG are compressed (43.3 → 27.6 MB). The 3 GIFs are untouched.

Current score: **58/100**. Estimated after Critical + High: ~75.
See `FULL-AUDIT-REPORT.md` for evidence.

## 🔴 Critical — fix immediately

- [x] **Fix broken footer blog links** in `_data/navigation.yml` (`footer_nav` → Blog). They 404 live, from every page:
  | Label | Currently | Change to |
  |---|---|---|
  | Mike Posner and the power of storytelling | `/blog/mike-posner-storytelling/` | `/blog/mike-posner-and-the-power-of-storytelling/` |
  | A study in colour | `/blog/a-study-in-colour/` | `/blog/a-study-in-colour-finding-the-perfect-palette-for-user-interfaces/` |
  | Golden rules of logo design | `/blog/tusk-logo-design/` | `/blog/fibonacci-phi-and-the-golden-rules-of-logo-design/` |
  | To define is to limit | `/blog/to-define-is-to-limit/` | ✅ already correct |
- [x] **Remove the 404 page from the index.** In `404.html` front matter add `sitemap: false` (the layout then emits `noindex`) and `title: Page not found`.
- [x] **Fix the 404 page button**: `href="/resources/"` → `href="/"`.

## 🟠 High — within 1 week

- [x] **Create or replace the missing OG images**: `assets/images/open_graph/og_blog.png` and `og_main.png` (1200×630), or point `pages/blog.html` and `pages/portfolio.html` at `/assets/images/og-main.png`.
- [x] **Give case studies real dates**: add `date: YYYY-MM-DD` to each file in `_portfolio/`, and `seo: type: CreativeWork` in the `_portfolio` defaults in `_config.yml`. This fixes `datePublished` and sitemap `lastmod`.
- [x] **Strengthen identity and schema** in `_config.yml` *(LinkedIn added: https://www.linkedin.com/in/ed-stennett/)*:
  ```yaml
  author:
    name: Ed Stennett
  social:
    name: Ed Stennett
    links:
      - https://www.linkedin.com/in/<your-handle>
  ```
  and add a `Person` JSON-LD block to the homepage (name, jobTitle, worksFor Nomio, sameAs).
- [x] **Homepage title**: `title: Home` → e.g. `Ed Stennett – Head of Growth, Product Marketing & Brand`.
- [x] **Alt text for 51 missing-alt images** (priority: `seenit-rebrand` 19, `tusk-go-to-market` 10, `tusk-social-media` 7, `building-a-brand-from-scratch` 6, `seenit-app-go-to-market` 6).
- [x] **Blog featured image alt**: add an `image_alt` front-matter field and use it in `_layouts/blog.html` instead of the hard-coded `alt=""`.
- [x] **Fix logo branding/alt**: header and footer logo is the Seenit logo with alt "Seenit Logo". Replace with a personal wordmark with alt "Ed Stennett", or at least fix the alt.
- [ ] **Decide on the blog** (dormant since 2019): refresh/retitle the best 3–4 posts, expand or `noindex` the thin ones (`tusk-social-media`, `hello-world`), and update the "As a Product Designer…" framing where it contradicts the current role.
- [x] **Add a dedicated `/about/` page** (bio, career timeline, LinkedIn). Repoint the "About" nav and footer links.

## 🟡 Medium — within 1 month

- [x] Rewrite the 16 over-length meta descriptions to 140–155 chars (priority: home, portfolio, uWork, Mike Posner, Fibonacci, To define is to limit). Add a short `seo_description` where the first paragraph doesn't work as a snippet.
- [~] Shorten titles over ~60 chars and strip trailing periods (study-in-colour, three-problems posts). Fix the 404 title. *(Periods stripped, 404 title fixed. The two long post titles are unchanged because they are also the H1s.)*
- [x] Replace "Read more" link text on cards with the post title (visible or `aria-label`).
- [ ] Add H2 subheadings to long posts.
- [x] Add related case-study and blog links to each case study and post. Replace `sample: 3` with a deterministic related-content list (same tag, or hand-picked).
- [x] Expand the footer to cover all 7 case studies and the top posts.
- [x] **Image optimisation**: resize and compress the 20+ files over 0.5 MB (e.g. `tusk-mikey.jpg` 2.8 MB), convert to WebP/AVIF with `<picture>`, replace large GIFs with MP4/WebP, and add `width`/`height` to images (CLS).
- [ ] Add security headers via Cloudflare Transform Rules / CloudCannon (HSTS, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`).
- [ ] Ask the host (or add a Cloudflare rule) to use 301 instead of 307 for www → apex and trailing-slash redirects.
- [x] Add `BreadcrumbList` JSON-LD for blog and portfolio pages.
- [x] Copy and typos: "each piece **of** work" (portfolio), "I've **built**" (home), explain "ACHiiVE" on first mention.
- [ ] Re-check Core Web Vitals at pagespeed.web.dev (the API was rate-limited during this audit) and in Search Console.

## 🟢 Low — backlog

- [x] Proper favicon set: `favicon.ico` (32×32), `apple-touch-icon.png` (180×180, from `siteicon.png`), and a `site.webmanifest`.
- [x] Remove the legacy `<META HTTP-EQUIV="Content-type">` from `_layouts/default.html`.
- [ ] Minify `main.css` (Sass `style: compressed`) and convert fonts to WOFF2.
- [x] Delete the unused JS libs in `assets/js/` (scrollmagic, glide, confetti, progressbar, jquery-lite) if nothing references them.
- [ ] Add visible "Last updated" dates to posts.
- [x] Optional: add `llms.txt` summarising who you are and linking your 7 case studies.
- [ ] Keyword-aware H1s for Blog and Portfolio index pages.
- [ ] Confirm `future: true` in `_config.yml` is intended.

## Verify after shipping
1. `JEKYLL_ENV=production bundle exec jekyll build` and re-crawl for 404s, missing assets and titles/descriptions.
2. Submit the updated `sitemap.xml` in Google Search Console and request indexing of the homepage.
3. Check Search Console → Pages for "Not found (404)" and "Soft 404", and Rich Results Test on one blog post and one case study.
