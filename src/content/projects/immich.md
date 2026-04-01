---
title: "Immich Photo Library"
description: "Self-hosted photo and video library consolidating 26 years of family media from old Buffalo NAS drives and iPhone backups, with ML-powered face recognition."
status: "Active"
tags: ["Homelab", "Self-Hosted", "Photos"]
techStack: ["Immich", "TrueNAS SCALE", "Docker", "Python", "Cloudflare Tunnel", "Tailscale"]
startDate: "2026-03-28"
featured: false
heroImage: ../../assets/immich/immich_logo_with_name.png
tasks:
  - title: "Deploy Immich from TrueNAS app catalog"
    status: "done"
    priority: "high"
  - title: "Configure storage path to /tank/photos"
    status: "done"
    priority: "high"
  - title: "Write Python script to upload Buffalo NAS photos via Immich API"
    status: "done"
    priority: "high"
  - title: "Filter unwanted content (screenshots, memes, stock photos)"
    status: "done"
    priority: "high"
  - title: "Begin face identification and tagging from ML suggestions"
    status: "done"
    priority: "medium"
  - title: "Back up iPhone photos and videos"
    status: "done"
    priority: "high"
  - title: "Resolve Cloudflare timeout issue for large video uploads"
    status: "done"
    priority: "high"
  - title: "Configure Cloudflare tunnel (immich.harrisonsmith.me)"
    status: "done"
    priority: "high"
  - title: "Complete face identification (share remaining with family)"
    status: "todo"
    priority: "medium"
  - title: "Give family members access to shared albums"
    status: "todo"
    priority: "medium"
milestones:
  - title: "Immich deployed and accessible"
    completed: true
  - title: "Buffalo NAS photos imported"
    completed: true
  - title: "iPhone backup complete"
    completed: true
  - title: "Accessible publicly via Cloudflare tunnel"
    completed: true
  - title: "Family given access"
    completed: false
---

Immich is the photo and video management server running on the home NAS. The primary goal was consolidating years of family photos that had been sitting on old Buffalo NAS drives, along with a complete iPhone backup. Part of the [TrueNAS SCALE Setup](/projects/truenas-setup/).

## Buffalo NAS Photo Import

After the [TrueNAS setup](/projects/truenas-setup/) cloned the Buffalo NAS data to `/tank/buffalo`, the photos and videos needed to be imported into Immich. Rather than pointing Immich at a folder and letting it scan, I used the Immich REST API to upload programmatically — this preserves original file timestamps and handles duplicates more cleanly than a bulk folder import.

The Buffalo drives contained several layers of photo libraries:
- Thousands of family photos and videos dating back 26 years
- Backups of old computers, most of which had their own photo libraries mixed in

The API upload ran for a long time given the volume. Once complete, Immich's ML started grouping faces and categorizing scenes automatically.

## Filtering Unwanted Content

The raw import included a lot of noise: screenshots, memes, stock photos, app icons, and random internet downloads that had accumulated in photo folders over the years. Immich's ML-powered search makes this surprisingly manageable — searching for terms like "screenshot," "meme," or "wallpaper" surfaces most of the clutter. I went through each search result and removed anything that didn't belong.

After filtering: over half a terabyte of photos and videos spanning 26 years.

## Face Identification

Immich's ML automatically clusters faces across the library but needs manual labels to attach names. I started working through the suggested clusters, naming everyone I recognized and merging groups where the model split one person across multiple clusters.

There are faces I can't identify — older relatives or family friends I don't recognize from photos taken before I was born or when I was very young. The plan is to eventually give family members access so they can name the people I can't.

## iPhone Backup

After the Buffalo import, I backed up roughly 12,000 photos and 500 videos from my iPhone. Same process: API upload, then a filtering pass to remove screenshots, memes, and other unwanted content from the phone library.

### Cloudflare Tunnel Timeout Issue

Uploading overnight while away from home ran into a real limitation: Cloudflare tunnels have a connection timeout that's short enough to kill transfers of medium-to-large video files. The photos were fine — it was specifically the larger video files (anything over a few hundred MB) that would fail mid-upload.

The fix was Tailscale. With a direct Tailscale connection to the NAS, the upload bypasses Cloudflare entirely and there's no timeout to worry about. I split the upload: photos through the Cloudflare tunnel, videos over Tailscale. Everything completed overnight.

## Remote Access

Immich is accessible publicly at `immich.harrisonsmith.me` via Cloudflare tunnel. Immich handles its own user authentication — accounts can be created per person and library sharing is configurable at the album or person level.

Tailscale remains the fallback for large uploads or anything where the Cloudflare tunnel is too limiting.
