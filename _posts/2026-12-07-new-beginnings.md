---
title: New beginnings
description: 'It’s been nearly eight years since I wrote a blog. Work has changed and so has this site. This is how I rebuilt it, and why it looks the way it does.'
tags:
  - Design
date: 2026-12-07 13:45:00 +0000
image_width: 1600
image_height: 900
image: /assets/images/blog/2026-12-07-new-beginnings.png
image_alt: A yellow and green sunburst on a blue sky, setting behind wavy black and cream lines.
duration: 7 min read
---

It’s been nearly eight years since I wrote a blog, and in that time an enormous amount has changed, especially within the working world.

COVID completely changed where we work. I wrote my previous blog from an office where I spent every working day. Doctor’s and dentist appointments were taken during lunch breaks, or before and after the working day. Gym classes were reserved for evenings and weekends, and mornings if you’re that kind of person. Now it is not unreasonable to demand a role in which you are fully remote. The majority of companies have landed on a sort of compromise, so we find ourselves in the hybrid model. With it came the amusing emergence of the TWaTs, people that work Tuesdays, Wednesdays, and Thursdays in the office.

And after COVID came artificial intelligence, perhaps the biggest change in the working world we’ve seen since the dot-com boom.

## How I used to build

My old site was entirely hand-coded, with the odd snippet from Stack Overflow to help with what were no doubt some fairly rudimentary styling issues I was having with CSS. I’d built the site with Jekyll, a static site generator which takes a bunch of Markdown and HTML files and compiles them into a very fast site. Then, with the CloudCannon content management system, I was able to add new portfolio pages and blogs without having to touch the code.

<img alt="The home page of my old website, with a white background, a serif headline that reads Hello, I’m Ed Stennett, and a hand-drawn illustration of a waving hand." src="/assets/images/blog/2026-12-07-old-site.png" width="1440" height="900">
<p class="caption">The home page of my old site.</p>

It worked well, and it’s what I did when migrating Seenit and then more recently Nomio. It’s a stack I know well and a stack I understand. It’s also a stack that has been completely transformed by the world of AI.

Work that was once written is now dictated and generated through large language models. Lines that were pushed pixel by pixel and colours that were selected achingly are now handed off to large language models that, however hard it may be to write and admit, do a pretty excellent job.

Work has changed. For the better, I’m not so sure.

## A sea of sameness

Which is where I found myself today. I had a very old website, one that no one really looked at and that I had left to rot. So with my wife unwell and my daughter asleep, I decided to see what I could do to update it.

The low-effort work you see uses things like Claude Design to put together a fairly nice-looking site. It’s responsive and mobile friendly, and it has just enough animation throughout to somewhat delight the users. I fear we’ve got ourselves into a sea of sameness, though. As a marketer, every portfolio I receive from a freelancer or a prospective partner looks remarkably similar. The same six to eight fonts, the likes of Fraunces and Playfair, are littered across a sort of beige background with tones of orange. It’s a shame.

<img alt="A mock portfolio site in the generic AI style. It has a cream background, orange buttons, an italic overline, and a serif headline that reads Design that feels human, built for growth." src="/assets/images/blog/2026-12-07-sea-of-sameness.png" width="1560" height="974">
<p class="caption">I mocked this up for the post. You have seen it before.</p>

Design and brand are something I’ve always loved and cared passionately about. I’ve spent many working days agonising over the right colour and the right font. So when I looked at my site, something that was very simple and functional, I wanted to design something that was a little different. I didn’t want it to conform to the sea of sameness we see across so many websites and portfolios. I doubt many people will look at this site, but it is at least something I can feel proud of. It’s a better representation of the work I do and the keen eye I have for detail.

## Back to 1919

So I transported myself back to 1919 in Germany. The quite brilliant Walter Gropius founded a movement in Weimar that, some 100 years later, litters the walls of middle-class homes up and down the country. He founded the Bauhaus. It ran for 14 years, until the Nazis forced its closure in 1933.

<div class="img-pair">
    <div style="--ratio: 0.64"><img alt="A 1923 postcard for the Bauhaus exhibition in Weimar. A white shard, a yellow semicircle, a red rectangle, and a blue line sit on a black background." src="/assets/images/blog/2026-12-07-bauhaus-moholy-nagy.jpg" width="904" height="1413"></div>
    <div style="--ratio: 0.698"><img alt="A 1923 postcard for the Bauhaus exhibition in Weimar. A grey diagonal band, a red circle with the exhibition’s name inside it, and a red square sit on a cream background." src="/assets/images/blog/2026-12-07-bauhaus-schlemmer.jpg" width="1004" height="1438"></div>
</div>
<p class="caption">Postcards for the 1923 Bauhaus exhibition in Weimar, by László Moholy-Nagy and Oskar Schlemmer. Public domain, via Wikimedia Commons.</p>

The core idea was that form follows function. You must strip away unnecessary decoration and focus on clean lines and geometric shapes with a practical purpose. It’s something I feel the new wave of samey design that we see generated from LLMs could listen to.

Good design, as we all know, is achieved not when there’s nothing more to add, but when there’s nothing more to take away. The abundance of italic overlines and random dividers, those little AI smells you see across every design, could perhaps take note of what the Bauhaus sought to do. And perhaps something we could all remember is that form follows function.

## Two fonts

In approaching the design, I read up on a bunch of Bauhaus books and articles across the web. It’s always been something I’ve been interested in.

Then came the fonts. The usual candidates we see across the sea of sameness are the likes of Fraunces, Playfair Display, Instrument Serif, Inter, DM Sans, Space Grotesk, and Lato. Rather than cracking open Google Fonts and downloading those, I went to the quite brilliant [Displaay](https://displaay.net) font foundry and picked Serrif and Saans as the two fonts.

<div class="type-specimen" role="img" aria-label="An uppercase and lowercase A set in Serrif, next to the same letters set in Saans.">
    <div><span class="specimen-serif">Aa</span><span class="specimen-name">Serrif</span></div>
    <div><span class="specimen-sans">Aa</span><span class="specimen-name">Saans</span></div>
</div>
<p class="caption">Serrif for headings and Saans for everything else.</p>

## Lines that move

I then wanted to add something playful to it. I like the idea of straight lines, but straight lines that distort and wave. It makes the site feel alive. There’s a sort of intentionality about the animation that I enjoy, rather than just little flickers and flutters here and there, and that to me feels important.

<div class="wave-demo" data-wave-demo>
    <div class="wave-demo-stage">
        {% include sunburst.html %}
        {% include waves.html %}
    </div>
    <div class="wave-demo-controls">
        <label>Lines <input type="range" min="1" max="10" step="1" value="6" data-wave-var="--lines"></label>
        <label>Swing <input type="range" min="0.2" max="1.6" step="0.1" value="1" data-wave-var="--amp"></label>
        <label>Colour <input type="range" min="0" max="360" step="1" value="185" data-wave-hue></label>
    </div>
</div>
<p class="caption">The site’s sunburst and lines. Drag the sliders to redraw them.</p>

And I wanted to use colour throughout, but colour that was different, colour that was expansive. I didn’t want the same sea of beige and orange that we see as a result of poor design. I wanted a sunburst that moves and that doesn’t conform to a brand bible and a list of brand colours. It’s something that delights and interests because, as we all know, [to define is to limit](/blog/to-define-is-to-limit/).

## A to-do list of my own

I’d recently used AI to try and solve a problem I’d had around productivity and to-do lists. The result is [Mia](/mia/). It was quite a nice way of going back to figuring out what job I was hiring Mia to do. Really, it was replacing the Mac Notes app, where I’d kept a grouped list of checkboxes for the work I was, in effect, looking for it to help me track.

One of the issues I had is that on calls, or in messages and emails, I might promise something. Had I not written it down in the Notes app, it would oftentimes be when someone reminded me that I’d be nudged into actually doing the thing I said I would.

So the first and most important thing about Mia was that it would connect to the tools I use, namely Granola, Notion, Gmail, Google Calendar, and Slack. They span my external and internal communication and my calls, which is where my workload is broadly defined. The rest sits in a Notion database, where I track bigger projects and the discrete tasks that pertain to them.

Mia is a simple macOS app that connects to those tools and, through a large language model, deciphers what stuff I should work on.

<img class="img-app" alt="Mia’s to-do list, with a suggestions tray beside it. The tray shows to-dos drafted from a meeting, a Slack message, an email, and a Notion task." src="/assets/images/mia/suggestions.png" width="1400" height="1135">
<p class="caption">Mia, with the to-dos it has suggested on the right.</p>

I can then do neat things like group to-dos and add priorities and deadlines. It’s the usual stuff you might expect, but within a very simple interface, and it helps me to prioritise.

I can select which thing I’m working on and how long I want to work on it. Again, that’s something I find really difficult with context switching. It takes discipline to say, okay, for the next hour I’m going to work on this one thing. I can’t see the rest of my to-do list, and it opens up a timer in my menu bar, so I know that I’m in a deep work stage. Clicking done carries a nice animation, and when I’ve done everything it releases some nice confetti.

On top of that, I can hand off tasks to Claude and Grok Bot. These tasks contain context from the source, be it Granola, Slack, Notion, or Google Workspace, and the large language models can help me do things. This is especially useful for stuff like a follow-up email, which gets added to my drafts. There are also annoying little tasks that can actually be done in the background and don’t need a huge amount of judgment. They just need brute force to work through.

<img class="img-app" alt="A to-do in Mia with its hover buttons showing, and the label “Ask Claude to help get this done”." src="/assets/images/mia/handoff.png" width="1400" height="648">
<p class="caption">Hover a to-do and choose Claude or Grok Bot.</p>

For now, I’m using it, and it’s having a sort of disproportionately positive effect on my work. It’s also nice to think about problems from a product perspective, and to try to fix them whilst keeping an app as simple as possible and not bloated.

I’m sure there are several thousand to-do apps, if not more, with a sharp spike in their genesis over the past couple of years. What I’ve liked about making my own is that it’s forced me to think. It’s forced me to subtract ideas and features and keep the interface as clean as possible, with all the intelligent stuff happening in the background.

## What’s next

So here we find ourselves, nearly nine years on from my first blog. Perhaps I’ll continue to write. In any case, I think it’s important to stamp where we are and look at the way the working world and the wider world have changed.

I wonder what’s next.
