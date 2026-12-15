---
title: "What Else Is Hiding in Your GoPro Footage"
date: "December 15, 2026"
sortDate: "2026-12-15"
type: essay
topics: [engineering, product, tools]
tags: [Engineering, Motorsport, Product]
excerpt: "Lap times were one question. The GoPro file has answers to a lot more: where you braked, how hard you cornered, how fast you really went. I built GPMF Studio to read all of it."
readtime: "6 min read"
slug: whats-hiding-in-your-gopro
---

On October 29 I drove an F4 at the Nürburgring Driving Academy, on the Müllenbach loop. My GoPro MAX was recording the whole session.

This is lap 7. It took 53.2 seconds. I hit 177 km/h on the straight and dropped to 36 km/h in the slowest corner. None of those numbers came from watching the video. They came from data the camera wrote next to it.

<figure class="lap-player" data-lap-src="/data/nurburgring-f4-lap7.json">
<figcaption>Lap 7, F4 at the Nürburgring Müllenbach loop, 29 October 2026. GPS at 10 samples per second, read straight from the GoPro file. The track colour shows speed, from blue (slow) to red (fast). Lateral g is calculated from the GPS path.</figcaption>
</figure>

<script src="/js/lap-player.js" defer></script>

## Your camera records more than video

Every GoPro since the HERO5 writes a telemetry track called GPMF, alongside the video and audio. Media players ignore it, so most people never know it's there.

On my camera it holds:

- **GPS**: position, altitude and speed, 10 times a second.
- **Accelerometer**: about 200 readings a second. Braking, cornering, every bump.
- **Gyroscope**: how the camera rotated.
- **Gravity vector**: which way is down.

Here's the part I like. The Nürburgring file is 11 GB of video. The telemetry track inside it is under 10 MB. Less than a tenth of a percent of the file, and it's the part that tells you what actually happened.

## Lap times were one question

Yesterday I wrote about [gopro-laptimes](/articles/gopro-laptimes), a script that turns that GPS track into lap times. It answers one question well: how fast was each lap?

But it's a script. You run it in a terminal, you remember the flags, and you get a CSV. That's fine when the question is fixed and you're the only one asking it.

Most of my questions aren't like that. Where did I brake on that lap? How much lateral load did I carry through the fast corner? Did the second session look different from the first? Every new question meant another script or another parser, and another evening fixing edge cases before I could see anything.

**I didn't need more scripts. I needed to see the data first, and decide what to ask after.**

## So I built GPMF Studio

[GPMF Studio](/gpmf-studio-site/) is a free desktop app for macOS, Windows and Linux. You drag in a GoPro file and it shows you everything the camera recorded:

- every telemetry stream in the file, with its sample rate and duration
- the GPS track on a map
- accelerometer and gyroscope charts
- exports to GPX, KML, CSV or JSON

The lap above went through the same parser the app uses. Nothing in that player is simulated.

## The decisions that mattered

Most of the work wasn't in the features. It was in a handful of choices that make the difference between a tool you use once and one you keep open.

**Never touch the video.** A naive approach decodes the whole file. GPMF Studio asks ffmpeg to copy out just the telemetry track and leaves the video alone. The 11 GB file only gives up its 10 MB.

**Keep the window alive.** Parsing runs in a separate worker, so the app doesn't freeze while it reads a long session.

**Handle chapters for me.** GoPro splits long recordings into several files. My Nürburgring session came out as two. The app spots the chapters and offers to merge them, so a session is a session, not a pile of fragments.

**Export to formats other tools already speak.** GPX goes into Strava or Google Earth. CSV goes into a spreadsheet. JSON goes into whatever code you write next. The app doesn't try to be the last step.

**Nothing leaves your computer.** No account, no upload, no analytics. It's your driving data. It should stay on your machine.

## What one lap tells you

Back to lap 7. Even without the video, the data tells the story.

The lap starts flat out at 176 km/h, and seven seconds later I'm down to 78. That's the braking zone, and on the chart it's a cliff. The slowest point is 36 km/h, about 29 seconds in. In the faster corners the lateral load sits around 1.4 to 1.5 g. And the GPS shows 37 metres of elevation change over a lap of about 1.5 km.

That's one lap, from one file I'd already filmed for a video. I didn't add a sensor. I didn't buy a logger. I just read what was already there.

## The point

Lap times were the first question I asked of my footage. They shouldn't be the last one.

If you film anything with a GoPro (a track day, a ride, a hike, a ski run), the data is in your files right now. [GPMF Studio](/gpmf-studio-site/) is how I read mine.

**The camera was recording all of it. Most of us just never looked.**
