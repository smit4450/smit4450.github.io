---
title: "Jellyfin Media Server"
description: "Self-hosted media server on the home NAS with AMD GPU-accelerated transcoding, built from years of collected movies and shows recovered from old Buffalo NAS drives."
status: "Active"
tags: ["Homelab", "Self-Hosted", "Media"]
techStack: ["Jellyfin", "TrueNAS SCALE", "Docker", "VAAPI", "RX 6800 XT", "Python", "TMDB API"]
startDate: "2026-03-27"
featured: false
heroImage: ../../assets/jellyfin/Jellyfin_logo_with_name.png
tasks:
  - title: "Deploy Jellyfin from TrueNAS app catalog"
    status: "done"
    priority: "high"
  - title: "Configure GPU passthrough (VAAPI / RX 6800 XT)"
    status: "done"
    priority: "high"
  - title: "Mount /tank/media into Jellyfin container"
    status: "done"
    priority: "high"
  - title: "Write TMDB API script to rename files to Jellyfin conventions"
    status: "done"
    priority: "high"
  - title: "Run metadata scan and verify library"
    status: "done"
    priority: "high"
  - title: "Configure Cloudflare tunnel (jellyfin.harrisonsmith.me)"
    status: "done"
    priority: "high"
  - title: "Set up user accounts for family sharing"
    status: "todo"
    priority: "medium"
  - title: "Fine-tune transcoding profiles"
    status: "todo"
    priority: "low"
milestones:
  - title: "Jellyfin accessible on local network"
    completed: true
  - title: "GPU transcoding verified"
    completed: true
  - title: "Full library scanned and metadata matched"
    completed: true
  - title: "Accessible publicly via Cloudflare tunnel"
    completed: true
  - title: "Family accounts configured"
    completed: false
---

Jellyfin is the media server running on the home NAS, serving the movie and TV show library recovered from the old Buffalo NAS drives. Part of the broader [TrueNAS SCALE Setup](/projects/truenas-setup/).

## GPU Transcoding

The RX 6800 XT (RDNA 2) stayed in the NAS specifically for this. TrueNAS SCALE exposes the GPU as a VAAPI render node (`/dev/dri/renderD128`), which gets passed into the Jellyfin Docker container via the GPU configuration section of the app settings.

RDNA 2 supports H.264, HEVC, and AV1 decode, plus H.264/HEVC encode via VAAPI. In practice this handles multiple simultaneous 1080p streams without putting meaningful load on the 5600G. The iGPU alone would become a bottleneck quickly with any real concurrent usage.

## Media Library

The library came primarily from two Buffalo NAS drives that had been sitting unused for roughly eight years. The raw data was first cloned to `/tank/buffalo` via robocopy as part of the [TrueNAS setup](/projects/truenas-setup/), then the media was moved into `/tank/media/movies` and `/tank/media/shows`.

The problem was naming. Files came from a variety of sources with no consistent naming conventions, and Jellyfin's automatic metadata parser made a lot of mistakes on the raw filenames. I wrote a Python script that:

1. Reads the existing filename and any embedded metadata
2. Queries the TMDB API to find the best match by title and year
3. Renames the file to Jellyfin's expected format — `Movie Title (Year)/Movie Title (Year).ext` for movies, `Show Name/Season XX/Show Name S01E01.ext` for episodes

After running the script and rescanning the library, the match rate went from poor to near-perfect. The remaining mismatches were edge cases that Jellyfin's manual correction handles fine.

## Remote Access

Jellyfin is accessible publicly at `jellyfin.harrisonsmith.me` via Cloudflare tunnel. Jellyfin's native user accounts handle authentication — no additional auth layer needed. Friends and family can be given accounts with whatever library access makes sense.

For anything that doesn't work well over the tunnel, Tailscale provides a direct path to the NAS.
