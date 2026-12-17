---
title: "What My Heart Was Doing at 176 km/h"
date: "December 16, 2026"
sortDate: "2026-12-16"
type: note
topics: [engineering, product]
tags: [Engineering, Motorsport, Open Source]
excerpt: "My GoPro knows how fast I went. My watch knows how hard my heart was working. heartline puts both in one file, so a video can show them together."
readtime: "4 min read"
slug: heartline
---

At the Nürburgring in October, my heart averaged 136 bpm on the slow parts of the lap. Above 100 km/h it averaged 148. The peak was 163.

I know that because two files finally agreed on what time it was.

<figure class="clip">
<video src="/images/heartline-demo.mp4" poster="/images/heartline-demo.jpg" autoplay muted loop playsinline preload="metadata" width="540" height="676"></video>
<figcaption>F4 at the Nürburgring, October 2026. Speed and track map from the GoPro's GPS, heart rate from my Fitbit.</figcaption>
</figure>

## Two devices, two files

My GoPro records GPS. My Fitbit records heart rate. Neither knows the other exists.

Overlay tools want one file. Most of them read a single data source, so you pick: speed and a track map, or heart rate. Not both. For a racing video that's exactly the wrong choice. The interesting part is the two together, the heart climbing as the speed does.

So I wrote [heartline](https://github.com/felipecabargas/heartline). You give it the GPS track and the heart-rate export, and it gives you back one GPX with heart rate and speed on every point.

```
heartline track.gpx heart.tcx -o merged.gpx
```

One Python file, nothing to install beyond Python itself. It's open source, MIT license.

## The boring parts that matter

Merging two files sounds trivial. It mostly is, except for three things.

**The clocks don't match.** The GoPro's GPS time is UTC. The Fitbit exports local time with an offset. heartline puts both on the same clock, and if your watch drifted, you can shift it by a few seconds.

**Watches don't sample every second.** Heart rate arrives every few seconds, GPS ten times a second. Between two heart-rate readings, heartline fills the gap smoothly, so the number on screen changes like a real heart instead of jumping.

**Missing data stays missing.** I started the watch five minutes after the camera. Those five minutes have no heart rate in the merged file, and the same goes for any gap longer than ten seconds. Nothing is made up. On the Nürburgring session, 7,788 of 10,486 GPS points got a heart rate, and every one of them is real.

## Getting it into a video

The merged file works with the overlay tools people already use, like Telemetry Overlay and OVRLEY, and it uploads to Strava or Garmin Connect if you just want the chart.

I edit in DaVinci Resolve, so I also wrote a script for it. It reads the merged file and builds the overlay right in Resolve: a red heart that beats at your actual heart rate, the number, and a small BPM, the same layout as my reels. It works on the free version and runs on what Resolve already has, so there's nothing else to install. It's still experimental, so expect rough edges.

You still need the GPS track as a GPX. If it's on your GoPro, [GPMF Studio](/gpmf-studio-site/) exports one, which is how this whole thing started: first [lap times](/articles/gopro-laptimes), then [everything else in the file](/articles/whats-hiding-in-your-gopro), now the part my wrist was recording.

**Both devices were recording the whole time. They just weren't talking to each other.**
