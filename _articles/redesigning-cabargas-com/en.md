---
title: "Two Hemispheres: Redesigning This Site"
date: "December 14, 2026"
sortDate: "2026-12-14"
type: essay
topics: [engineering, product]
tags: [Engineering, Design, Web]
excerpt: "This site used to be a white page with a list of links. Now it has an aurora, two clocks and the real stars over Copenhagen and Santiago. It's still plain HTML, and it's still fast."
readtime: "4 min read"
slug: redesigning-cabargas-com
---

Until this week, cabargas.com was a white page with a column of links. System font, 680 pixels wide, nothing moving. It loaded fast and said almost nothing about who was writing.

That was fine for a handful of essays. Now there are more than ten, plus projects I actually want people to see, and a plain list made all of it feel like an afterthought.

## The idea: two hemispheres

I split my life between Copenhagen and Santiago. One sky has the northern lights, the other has the southern ones. That became the whole concept.

The homepage opens on an aurora, with a clock for each city, because that's my actual day. Someone is always asleep.

The aurora started as a side quest. I saw a grainy animated gradient on Threads and wanted to know if I could rebuild it without a library. I could. It became a small reusable piece that also gives every article its own header, one gradient per topic.

## A real sky

This is the part I like most. Each sky has its own stars, and they're real.

Pick borealis and you get Polaris and the Big Dipper. Pick australis and you get the Southern Cross ([like in my karting helmet](/images/karting-helmet.jpg)) and the two pointers, Alpha and Beta Centauri, with the Magellanic Clouds as faint smudges. They're not decoration in a random spot. The page works out the sidereal time in Copenhagen or Santiago and turns each constellation to where it actually sits in that sky right now. Come back in six hours and the Dipper has moved.

On your first visit you get the sky of your own hemisphere, guessed from your time zone. Visit from Chile and you see the Cross.

The aurora got the same treatment. My first version looked nice from far away, but the edges were lumpy and the rays looked like blocks. So I did some research on how real auroras are shaped, and used that to prompt Claude to rebuild it with the proper math. Now it hangs like the real thing: one long curtain, a sharp lower edge, light fading upward.

## Fast is a feature

None of this was allowed to make the site slow. A personal site that takes three seconds to show a headline is worse than a plain one. So there are a few rules:

- **No framework.** All the JavaScript on the homepage is about 25 KB before compression, more than half of it the shader.
- **The shader is capped.** It never renders above 1.5× pixel density, even on a retina screen. Nobody can see the difference at that grain.
- **The stars don't animate.** They're drawn once as a small SVG and re-aimed once a minute. No animation loop, nothing for the browser to repaint at 60 frames a second.

There's also a light mode for reading (top right corner), and the motion respects your system's reduced-motion setting.

## What I took out

A redesign is mostly deleting. The old site had a "Now" bar, a little status strip about what I was doing that week. It aged badly and nobody needs it on a homepage. Gone.

A lot of web design right now has the same fingerprints: the same gradient blobs, the same three-word eyebrows, the same rounded cards with an emoji in the corner. They're not wrong. They're just what you get when nobody made a decision. So I wrote down the tells I could spot and turned them into a checklist I run before shipping any change.

Then I learned the other half of the lesson. I ran the checklist on the new design, and it "fixed" things I had chosen on purpose. It swapped my headline font, brightened the theme, and flattened the project cards into rows. All of it was technically less "AI-looking". All of it was worse. I rolled it back.

**A checklist can't tell you what you meant.**

## The rest

Articles can now carry interactive pieces, like the lap player in my [GoPro essay](/articles/whats-hiding-in-your-gopro), which replays a real Nürburgring lap from GPS data. [Projects](/projects) got their own cards, with the karting telemetry and GPMF Studio next to the AI tools. Everything still works in English and Spanish.
