---
title: "Lap Times From a GoPro: No Transponder Needed"
date: "December 14, 2026"
sortDate: "2026-12-14"
type: essay
topics: [engineering, tools]
tags: [Engineering, Motorsport, Open Source]
excerpt: "I wrote a small open-source script that pulls lap times out of the GPS track hidden in GoPro MAX files. Checked against a real timing sheet, most laps land within a few hundredths of a second."
readtime: "5 min read"
slug: gopro-laptimes
---

On a track day the camera never stops. I press record on my GoPro MAX 2 before the first heat and it keeps going: the grid, the laps, the walk back to the pits, the wait, the next heat. At the end of the day I have a pile of chapter files and one question. How fast was I, lap by lap?

The footage already knows. Every raw GoPro file carries a GPS track, sampled many times per second, tucked into a metadata stream called GPMF. You just can't see it in the video.

So I designed a script to extract the data. It's called [gopro-laptimes](https://github.com/felipecabargas/gopro-laptimes), it's open source, and it turns a folder of `.360` files into lap times per heat, a best lap, and a CSV.

## What it does

You point it at a folder. It groups the chapter files that belong to the same recording, pulls the GPS samples out with `exiftool`, and splits the day into heats and laps.

```
gopro-laptimes.py ~/Desktop/track-day --start-lat 55.687760 --start-lon 11.693634
```

The coordinates are the start/finish line. You find them once per track and reuse them. Without them, the script tries to work out the line by itself, which works, but less reliably.

The output is a printout of every lap in every heat, plus `.csv` and `.json` files saved next to the footage.

## The hard part isn't the GPS

Reading GPS points is easy. Deciding what they mean is the hard part.

A lap is simple in theory: draw a small circle around the start/finish line and count every time you come back into it. In practice, a day at the track is full of things that look like laps and aren't.

- **Walking back to the pits.** If the pit lane passes near the line, the camera "crosses" it on foot. The script splits the day into heats first, using sustained speed, so walking around doesn't count.
- **The grid.** Karting starts are messy. You roll forward, stop, get repositioned, maybe jump the start. The script looks for the moment you leave the line for good, not the first time you move.
- **GPS glitches.** A bad fix can teleport you fifty meters in a tenth of a second. Points that imply an impossible speed get dropped, and the filter recovers if a bad point shows up right at the start.
- **The last lap.** Pit entry often runs wide of the line, so the final lap never closes. Instead of throwing it away, the script keeps it as an estimated lap if its length makes sense next to the others in that heat.

None of this is clever math. It's a list of ways real data lies to you, and a rule for each one.

## Does it actually work?

I checked it against a real transponder timing sheet. For laps away from the start, the script lands within **0.01 to 0.03 seconds** of the official times.

The first lap of each heat is the weak spot. It's off by a second or two, because the moment GPS says you left the grid won't match the exact moment a timing loop fires. I'd rather say that up front than hide it.

That accuracy comes from one small detail. GPS samples arrive at fixed intervals, and you almost never cross the line exactly on a sample. So the script interpolates between the two samples on either side of the crossing. That's where the hundredths come from.

## What it can't do

It needs the sky. Indoor tracks and heavy tree cover give you gaps or nonsense, and no amount of filtering fixes missing data.

It also needs the raw files straight off the camera. When you export or edit a video in GoPro's own player, the GPS track gets stripped out. Run the script on an export and it finds nothing.

And the gate around the line is one size for the whole track. If another part of the layout passes close to the start/finish line, you'll see lap times that alternate short and long. The fix is a smaller gate, at some cost to how well it catches the launch.

## Why build it

I like knowing where my time goes. A timing sheet gives me the numbers for the session it covers. The script gives me numbers from the footage I already have, matched to the video I'm going to watch anyway.

It's also a good example of the kind of tool that used to not be worth building. A niche problem, one user, a weekend of fiddling with edge cases. I wrote it with Claude Code, and the time went into the part that matters: looking at real data, finding where it lies, and writing down the rule.

If you race with a GoPro MAX, give it a try. It's MIT licensed, and it only needs Python and `exiftool`.

**The data was in the footage all along. It just needed someone to read it.**
