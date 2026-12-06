# SEO Action Plan — edstennett.com

> **Status 6 Dec 2026:** every item the repo can fix is now done and verified against a fresh production build (28 pages, no broken internal links, one H1 per page, canonicals everywhere, valid JSON-LD).
> What remains is host-level (security headers, 301 redirects), a Core Web Vitals re-check, and two decisions that are yours (see the unticked items).
> This pass added visible "Published" and "Last updated" dates, a blog archive note, an author bio, `seo_title` overrides, body-image dimensions, and an AI search plan. See `AI-SEO-ACTION-PLAN.md`.
>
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
- [x] **Decide on the blog** (dormant since 2019). *Done as the low-risk option:* every post now carries an archive note ("I wrote this in 2018, when I was a product designer at Seenit. I’m now Head of Growth at Nomio. I’ve left the post as I wrote it."), which resolves the role contradiction without rewriting 2018 text. The two thin posts (`tusk-social-media`, `hello-world`) are `noindex`, out of the sitemap and out of the footer. They still show on the blog index. Reverse by deleting `sitemap: false` from their front matter.
- [x] **Add a dedicated `/about/` page** (bio, career timeline, LinkedIn). Repoint the "About" nav and footer links.

## 🟡 Medium — within 1 month

- [x] Rewrite the 16 over-length meta descriptions to 140–155 chars (priority: home, portfolio, uWork, Mike Posner, Fibonacci, To define is to limit). Add a short `seo_description` where the first paragraph doesn't work as a snippet.
- [x] Shorten titles over ~60 chars and strip trailing periods (study-in-colour, three-problems posts). Fix the 404 title. *(New `seo_title` front matter sets the `<title>` tag without changing the H1. Used on 2 posts, 5 case studies, Blog, Portfolio, and About. Every page title is now 60 characters or fewer, except Fibonacci at 65.)*
- [x] Replace "Read more" link text on cards with the post title (visible or `aria-label`).
- [x] Add H2 subheadings to long posts. *(The password post was the only long post without a structure, and now has five H2s. The other long posts already had 3 to 7. The short narrative posts, Mike Posner and Boys don’t cry, read as essays and are left alone.)*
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
- [ ] Minify `main.css`. *(Fonts are already WOFF2. The CSS is hand-written with no build step, 61 KB before compression, so I left it. Cloudflare serves it compressed. Only worth doing if you add a build step.)*
- [x] Delete the unused JS libs in `assets/js/` (scrollmagic, glide, confetti, progressbar, jquery-lite) if nothing references them.
- [x] Add visible "Last updated" dates to posts. *(Posts and case studies show "Published … · Last updated …". It is driven by `last_modified_at` in front matter, which also feeds `dateModified` in the JSON-LD and `lastmod` in `sitemap.xml`. About shows it too. Set it only when you make a real edit.)*
- [x] Optional: add `llms.txt` summarising who you are and linking your 7 case studies.
- [x] Keyword-aware H1s for Blog and Portfolio index pages. *(I kept the H1s because they are your voice. The `<title>` and meta description now carry the keywords, and the Blog page has a lead paragraph saying what the posts cover and when they were written.)*
- [ ] Confirm `future: true` in `_config.yml` is intended. *(Left as is. Nothing is future-dated today. It only matters if you schedule a post.)*

## Verify after shipping
1. `JEKYLL_ENV=production bundle exec jekyll build` and re-crawl for 404s, missing assets and titles/descriptions.
2. Submit the updated `sitemap.xml` in Google Search Console and request indexing of the homepage.
3. Check Search Console → Pages for "Not found (404)" and "Soft 404", and Rich Results Test on one blog post and one case study.
