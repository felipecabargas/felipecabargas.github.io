---
title: "heartline: Heart Rate on My Onboard Videos"
date: "December 16, 2026"
sortDate: "2026-12-16"
type: note
topics: [engineering, product]
tags: [Engineering, Motorsport, Open Source]
excerpt: "A small open-source tool that merges heart rate from a watch with GPS from a GoPro, so a video can show both."
readtime: "1 min read"
slug: heartline
---

I wanted better clips for TikTok to show family and friends: speed and heart rate on screen at the same time.

<figure class="clip">
<video src="/images/heartline-demo.mp4" poster="/images/heartline-demo.jpg" autoplay muted loop playsinline preload="metadata" width="540" height="676"></video>
<figcaption>F4 at the Nürburgring. Speed from the GoPro, heart rate from my Fitbit.</figcaption>
</figure>

The GoPro has the GPS. The Fitbit has the heart rate. Overlay tools read one file at a time. [heartline](https://github.com/felipecabargas/heartline) merges both into a single GPX, with heart rate and speed on every point.

```
heartline track.gpx heart.tcx -o merged.gpx
```

It lines up the two clocks, smooths heart rate between readings, and leaves gaps empty instead of inventing data. There's also an experimental script that builds the overlay inside DaVinci Resolve, free version included.

Open source, MIT. [Get it on GitHub](https://github.com/felipecabargas/heartline).
