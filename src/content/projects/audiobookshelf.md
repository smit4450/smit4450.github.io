---
title: "Audiobookshelf"
description: "Self-hosted audiobook server on the home NAS, populated with Audible library exports via Libation."
status: "Active"
tags: ["Homelab", "Self-Hosted"]
techStack: ["Audiobookshelf", "TrueNAS SCALE", "Docker", "Libation", "Cloudflare Tunnel"]
startDate: "2026-04-01"
featured: false
heroImage: ../../assets/audiobookshelf/audiobookshelf_logo_with_name.png
tasks:
  - title: "Deploy Audiobookshelf from TrueNAS app catalog"
    status: "done"
    priority: "high"
  - title: "Configure storage path to /tank/audiobooks"
    status: "done"
    priority: "high"
  - title: "Install Libation and authenticate with Audible"
    status: "done"
    priority: "high"
  - title: "Export Audible library via Libation"
    status: "done"
    priority: "high"
  - title: "Add exported audiobooks to Audiobookshelf library"
    status: "done"
    priority: "high"
  - title: "Configure Cloudflare tunnel (audiobookshelf.harrisonsmith.me)"
    status: "done"
    priority: "high"
  - title: "Set up user accounts for sharing"
    status: "todo"
    priority: "low"
milestones:
  - title: "Audiobookshelf deployed and accessible"
    completed: true
  - title: "Audible library imported"
    completed: true
  - title: "Accessible publicly via Cloudflare tunnel"
    completed: true
---

Audiobookshelf is the most recently added service on the home NAS, rounding out the three self-hosted apps alongside [Jellyfin](/projects/jellyfin/) and [Immich](/projects/immich/). Part of the [TrueNAS SCALE Setup](/projects/truenas-setup/).

## Audible Library Import

Audible DRM makes it non-trivial to use purchased audiobooks outside of Amazon's ecosystem. **Libation** handles this — it authenticates with Audible, downloads your library, and removes the DRM, producing standard MP3 or M4B files that any player can use.

The process on Windows was straightforward: install Libation, authenticate with Audible credentials, select the books to download, and let it run. The resulting files went into `/tank/audiobooks`, which Audiobookshelf scans automatically and matches against standard audiobook metadata sources.

## Remote Access

Accessible at `audiobookshelf.harrisonsmith.me` via Cloudflare tunnel. Like the other services, Audiobookshelf manages its own user authentication.
