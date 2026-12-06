# AI SEO Action Plan: edstennett.com

**Date:** 6 Dec 2026
**Goal:** get Ed Stennett and the case studies cited when people ask AI assistants about him, his work, or go-to-market for in-house legal tech.
**Method:** the `ai-seo` skill's audit applied to a fresh production build, plus one live web search as a baseline. I did not query ChatGPT, Perplexity, or Google AI Overviews directly, so the monthly checks below are still to do.

See `ACTION-PLAN.md` for the traditional SEO items. Several of them (dates, schema, author signals) also serve AI search.

## Baseline

A search for "Ed Stennett Head of Growth Nomio" returned five sources. `edstennett.com` was not one of them.

| Source | What it says |
|---|---|
| LinkedIn | Head of Growth at Nomio, "a contract management service for lean legal teams" |
| nomio.com/about | Team page, name and title only, no link to this site |
| Inclusie Club interview | Career and Nomio background, in his words |
| CloudCannon customer story | The 2.5 day Webflow to Astro rebuild |
| nomio.com event page | The Dublin panel, "interviewed 100 in-house lawyers" |

AI systems cite third-party pages more than a personal site, so the aim is for this site to be the page those sources point at and agree with.

## Findings

### 1. The facts disagree across sources (biggest risk, needs you)

AI answers blend sources. Where the sources disagree, the answer gets vague or wrong.

| Fact | This site | Elsewhere |
|---|---|---|
| Seenit title, May 2022 to Apr 2024 | Head of Marketing | LinkedIn says Marketing Lead |
| Seenit title, May 2021 to May 2022 | Marketing Lead | LinkedIn says Senior Marketing Manager |
| What Nomio is | "the contract data layer for in-house legal teams" | LinkedIn says "a contract management service for lean legal teams", the interview says "contract repository" |
| Interviews behind the reports | 53 people across two reports | Interview says 25 for Ready or Not?, the Dublin event page says 100 |
| Marketing experience | 13 years | LinkedIn says 12 years 10 months (fine, it is rounding) |

I took the site's `_data/cv.yml` as the source of truth and wrote the new FAQ, `llms.txt`, and schema to match it. Check the Seenit titles and the interview counts, then update whichever side is wrong.

### 2. AI crawler access

`robots.txt` had no rules. Nothing was blocked, but nothing said AI bots were welcome either. It now allows GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-User, Claude-SearchBot, anthropic-ai, PerplexityBot, Perplexity-User, Google-Extended, and Bingbot by name, and points at the sitemap.

### 3. Content extractability

| Check | Before | After |
|---|---|---|
| Clear definition in the first paragraph | Home and About only in first person | Third-person "Who is Ed Stennett?" answer, plus a Details panel with role, experience, specialisms, and previous employer |
| Self-contained answer blocks | Case study TL;DRs only | Plus four FAQ answers on About, each readable alone |
| Statistics with sources | Case study results are first-party and specific | No change. Third-party stats in older posts are not cited (see "Not done") |
| FAQ section with natural-language questions | No | Yes, with `FAQPage` markup |
| Schema | `WebSite`, `BlogPosting`, `CreativeWork` | Plus one shared `Person` entity, `ProfilePage`, `FAQPage`, `BreadcrumbList` |
| Expert attribution | Name in the byline only | Author bio under every post and case study, linking to About |
| Recently updated | No dates shown | "Published" and "Last updated" shown and in JSON-LD and sitemap |
| Headings match query patterns | Case studies yes, About no | About now has question headings |
| AI bots allowed | Implicitly | Explicitly |

### 4. Machine-readable summary

`llms.txt` was a static file. It is now generated from the site, so new case studies and posts appear without editing it. It also leads with a key facts block (role, experience, previous roles, contact) and lists each case study with its date.

## Done in this pass

- [x] `robots.txt` with named AI crawlers allowed and the sitemap line.
- [x] `llms.txt` rebuilt from the portfolio and blog collections, with key facts.
- [x] One `Person` entity with a stable `@id`, `image`, `knowsAbout`, `alumniOf`, and `sameAs` (`_includes/person-jsonld.html`). It replaces the older hand-written block, which had no `@id` and fewer fields.
- [x] `ProfilePage` and `FAQPage` markup on About (`_includes/about-faq.html`). The answers live in `_data/cv.yml` under `faq`.
- [x] Details panel on About: experience, specialisms, and previous role added.
- [x] Author bio under every post and case study (`_includes/author-bio.html`).
- [x] Visible published and updated dates, matching the schema dates.
- [x] Archive note on blog posts, so an AI quoting a 2018 post knows the author's role at the time.
- [x] Contact page meta description now says what the page is for. It used to say he is not taking new clients.
- [x] Better alt text on three images that had the wrong description (xkcd password comic, two Seenit Capture screens), and one that was a duplicate.

## Still to do (outside the repo, in priority order)

- [ ] **Reconcile the facts table above** across LinkedIn, `cv.yml`, and Nomio's pages.
- [ ] **Link this site from the places AI already cites.** Put `edstennett.com` in the LinkedIn website field, and ask Nomio to link Ed's name on `nomio.com/about` and on the report bylines to `https://edstennett.com/about/`. The Inclusie Club and CloudCannon pages are next. These pages show up for his name today, and a link gives AI systems the same entity on both sides.
- [ ] **Keep the one-line description the same everywhere.** Pick one wording of "Head of Growth at Nomio" and use it on LinkedIn, the site, and any bios.
- [ ] **Publish original data on this site.** Original numbers are the most cited content type. The interview findings from the reports (for example, the 24% who can find every signed contract in one place) could be summarised on a case study with a link to the source report.
- [ ] **Monthly visibility check.** Run these in ChatGPT, Perplexity, and Google, and log whether the site is cited:
  1. Who is Ed Stennett, Head of Growth at Nomio?
  2. How did Nomio rebuild its website in 2.5 days?
  3. How do you run an event series for in-house lawyers?
  4. What did Nomio's Ready or Not? research find?
  5. How do you migrate from Salesforce to HubSpot?
  6. What makes a good password?

## Not done, and why

- **Third-party statistics in old posts.** The password post says attackers can try "~40 billion password hashes a second" without a source. Add a source or soften the claim if you want that post cited. I did not invent a citation.
- **`/pricing.md`.** The skill recommends one for SaaS products. This is a personal site with nothing to price.
- **Comparison tables and HowTo markup.** No page on the site is a comparison or a how-to, so adding them would be filler.
- **Blocking any AI crawler.** Citation needs access, so everything stays open. If you later want to stop training use only, block `CCBot` and leave the rest.
