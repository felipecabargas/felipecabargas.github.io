---
title: "Two Hemispheres: Redesigning This Site"
date: "December 14, 2026"
sortDate: "2026-12-14"
type: essay
topics: [engineering, product]
tags: [Engineering, Design, Web]
excerpt: "This site used to be a white page with a list of links. Now it has an aurora, two clocks and the real stars over Copenhagen and Santiago. It's still plain HTML, and it's still fast."
readtime: "5 min read"
slug: redesigning-cabargas-com
---

Until this week, cabargas.com was a white page with a column of links. System font, 680 pixels wide, nothing moving. It loaded fast and said almost nothing about who was writing.

That was fine for a handful of essays. There are ten now, plus projects I actually want people to look at. A plain list was making all of it feel like an afterthought.

So I redesigned it. Not with a framework or a theme. The site is still hand-written HTML, one CSS file and a small build script that turns markdown into pages.

## The idea: two hemispheres

I split my life between Copenhagen and Santiago. One sky has the northern lights, the other has the southern ones. That became the whole concept.

The homepage opens on an aurora. It's a WebGL shader, about 14 KB of JavaScript, that paints a slow, grainy gradient behind the headline. There's a switch under the clocks: **borealis** for green and violet, **australis** for pink and blue. The two clocks show the time in both cities, because that's my actual day. Someone is always asleep.

The shader started as a tiny side quest. I saw a grainy animated gradient on Threads and wanted to know if I could rebuild it without a library. I could, and then I made it smoother, closer to real northern lights. It ended up as a small reusable piece that now also gives every article its own header, with a different gradient per topic.

## The real sky

The newest part is the one I like most. Each sky now has its own stars, and they're real.

Pick borealis and you get Polaris and the Big Dipper. Pick australis and you get the Southern Cross and the two pointers, Alpha and Beta Centauri, with the Magellanic Clouds as faint smudges. They're not decoration in a random spot. The page works out the sidereal time in Copenhagen or Santiago and turns each constellation to where it actually sits in that sky right now. Come back in six hours and the Dipper has moved.

On your first visit you get the sky of your own hemisphere, guessed from your time zone. Visit from Chile and you see the Cross.

## Fast is a feature

I didn't want any of this to make the site slow. A personal site that takes three seconds to show a headline is worse than a plain one.

So there are a few rules:

- **No framework.** All the JavaScript on the homepage is about 25 KB before compression, more than half of it the shader.
- **Fonts live on the site.** Instrument Serif for headlines, Inter for text, JetBrains Mono for the small labels. Four files, 120 KB total, no calls to Google.
- **The shader is capped.** It never renders above 1.5× pixel density, even on a retina screen. Nobody can see the difference at that grain.
- **The stars don't animate.** They're drawn once as a small SVG and re-aimed once a minute. No animation loop, nothing for the browser to repaint at 60 frames a second.

There's also a light mode for reading, and the motion respects your system's reduced-motion setting.

## What I took out

A redesign is mostly deleting. The old site had a "Now" bar, a little status strip about what I was doing that week. It aged badly and nobody needs it on a homepage. Gone.

There was also an eyebrow over the headline: "Product · AI · Governance". Three words, a middle dot, small caps. It looked exactly like every AI-generated landing page I've seen this year. Gone too.

That one stuck with me. A lot of web design right now has the same fingerprints: the same gradient blobs, the same three-word eyebrows, the same rounded cards with an emoji in the corner. They're not wrong. They're just what you get when nobody made a decision. So I wrote down the tells I could spot and turned them into a checklist I run before shipping any change.

Then I learned the other half of the lesson. I ran the checklist on the new design, and it "fixed" things I had chosen on purpose. It swapped my headline font, brightened the theme, and flattened the project cards into rows. All of it was technically less "AI-looking". All of it was worse. I rolled it back.

**A checklist can tell you where you defaulted. It can't tell you what you meant.** The serif, the dark theme and the cards stayed because I picked them, not because a rule allowed them.

## The rest

Smaller things changed too. Articles can now carry interactive pieces, like the lap player in my GoPro essay, which replays a real Nürburgring lap from GPS data. Projects got their own cards, with the karting telemetry and GPMF Studio next to the AI tools. Everything still works in English and Spanish.

And the whole thing still deploys the same way: I write markdown, push, and a GitHub Action builds the pages.

The old site was fast because it did nothing. The new one is fast on purpose, and it finally looks like the person writing it. Two cities, two skies, one page.
