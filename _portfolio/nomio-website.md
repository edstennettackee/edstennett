---
title: Rebuilding the Nomio website in two and a half days
description: 'I moved nomio.com from Webflow to Astro and CloudCannon, with AI agents doing most of the build. Around 300 pages went live in two and a half days.'
image: /assets/images/portfolio/nomio-website-home.jpg
image_alt: The Nomio homepage after the rebuild
date: 2026-12-04 12:00:00
last_modified_at: 2026-12-05
image_width: 1600
image_height: 883
seo_title: Rebuilding the Nomio website in 2.5 days
company: Nomio
---

## TL;DR

I rebuilt nomio.com on Astro and CloudCannon, with AI agents in Cursor and Claude Code doing most of the build. The site has around 300 pages. It was redesigned and live in about two and a half days. My estimate for the same job on Webflow was four to twelve weeks.

CloudCannon published the full story as a [customer case study](https://cloudcannon.com/customers/nomio/).

* Around 300 pages migrated in two and a half days
* Lighthouse scores of 99 to 100 on the homepage
* A new case study takes five minutes to publish, down from three hours
* Feedback in Slack becomes a shipped fix in 10 to 15 minutes

## Background

Nomio is the contract data layer for in-house legal teams. Our buyers are general counsel and heads of legal, along with procurement and finance leaders. The website is our shopfront. Its job is to turn those visitors into demos.

I’m the only marketer at Nomio. The old site ran on Webflow and sat mostly untouched for a long time. That was fine until we decided to ramp up marketing and explain the product properly.

## The problem

Everything in Webflow happens with a mouse. A new solutions section meant building a collection, defining every field in the interface, and dragging the layout into place. Then I’d fix it for mobile and again for desktop.

One case study took me two to three hours to add. We’re a case-study-driven company, with more than 30 on the site and new content every week.

I told our CEO that a new site could take months on the existing stack. He asked if I could do it sooner. I said I’d try.

## Choosing the stack

I’d used CloudCannon before. At Seenit I ran the [marketing site on Jekyll and CloudCannon](/portfolio/seenit-website/) for years, so I knew my way around a static site.

For the generator, I asked a Claude project loaded with my background what it would recommend. It suggested Astro over Jekyll, especially with CloudCannon as the CMS. The structure was familiar and getting to a fast site was simple.

I wanted a CMS for one reason. I didn’t want to stay the only person who could touch the website. CloudCannon gives colleagues who aren’t developers a place to update the parts they look after. Its configuration sets which inputs are allowed and what each person can edit, so someone working on a blog post can’t wander into the rest of the site.

CloudCannon has also been documented for years. I can hand those docs to a model and let it build the configuration that used to need a person to study them first.

## Everything runs on branches

Git is the most underrated part of web development, particularly in marketing.

On Webflow, a change went live the moment I pushed it. On the new setup, main is locked and nobody edits it directly. Changes happen on a staging branch and get checked on a staging link. They only reach production when I hit publish.

Every branch is its own live site with its own URL. During the migration, each agent worked on a separate branch. A solutions page, a new case study layout, and a legal section could all move forward at once without touching the live site.

![The CloudCannon sites list for Nomio, showing production, staging, and several feature branches](/assets/images/portfolio/nomio-website-branches.jpg){: .larger-image width="1600" height="918"}

<p class="caption">Each branch gets its own site in CloudCannon. Image: CloudCannon.</p>

That’s what made a two-and-a-half-day rebuild feel safe. I can test anything on a branch, and if it breaks badly I close the branch.

## Four agents, four Lighthouse scores

I treat Lighthouse as the benchmark. On Webflow I could push accessibility and SEO close to 100. Performance was the stubborn one, full of unused CSS and heavy JavaScript I couldn’t control.

After the migration I branched off staging once per Lighthouse category and put a different agent on each branch. The homepage now scores 99 to 100 across performance, accessibility, best practices, and SEO. The same treatment then rolled out across the rest of the site.

## Opening the site up to the team

Adding a case study now takes about five minutes. I pointed an agent at the CloudCannon docs, told it we use Astro and described the front matter. It built the collection, and anyone can add content from there.

![The case studies collection in the CloudCannon editor](/assets/images/portfolio/nomio-website-case-study-editor.jpg){: .larger-image width="1600" height="917"}

<p class="caption">Case studies in the CloudCannon editor. Image: CloudCannon.</p>

The time saved matters less than who can do the work. On a lean team, one person owning the website is a single point of failure. Other people at Nomio can now go into CloudCannon and work out where content goes.

## From a Slack emoji to a shipped fix

We have an open feedback culture in a shared Slack channel, so there’s a steady stream of typos and “why is this page slow” messages. I used to add those to my to-do list.

Now I react to the message with a ticket emoji. A Notion agent spots the reaction and writes a ticket from a set schema. Claude opens a branch, reads the project’s agent reference file, and makes the change. It then drops a staging link back into the channel for me to approve.

Slow case study pages were the first real test. The pages had small autoplay videos that weren’t lazy-loading, so every one fired on load. Claude came back in 10 to 15 minutes with four changes and a recorded video showing the fix. I was working on something else the whole time.

## Results

* A site of 200 to 300 pages was rebuilt in two and a half days, against an estimate of four to twelve weeks on Webflow
* The homepage scores 99 to 100 on every Lighthouse category
* Publishing a case study went from three hours to five minutes
* Four or more branches and agents can work at once with no disruption to the live site

Traffic is up since launch. Marketing activity went up at the same time, so I can’t separate the two. The new site gave me the confidence to send traffic to it in the first place.

## Learning

* **What you build matters more than how you build it.** LinkedIn is full of people vibe coding a website over a weekend. The hard part comes afterwards, when you have to maintain it and let a team work on it without it falling over.
* **Branching is the safety net.** I wouldn’t let agents near a production site without it.
* **Keep the editing layer simple.** We can push big refactors into the site without disturbing the place people go to edit content.
* **Write things down for the agents.** Every agent reads the project’s reference file before it changes anything, so our conventions live in the repo.
