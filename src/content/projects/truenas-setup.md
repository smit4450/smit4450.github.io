---
title: "TrueNAS SCALE Setup"
description: "Software configuration of the home NAS: TrueNAS SCALE installation, ZFS pool, network shares, static IP, Tailscale and Cloudflare remote access, and full Buffalo NAS data migration."
status: "Active"
tags: ["Homelab", "Software", "Self-Hosted"]
techStack: ["TrueNAS SCALE", "ZFS", "SMB", "Docker", "Tailscale", "Cloudflare Tunnel", "Python", "Robocopy"]
startDate: "2026-03-20"
featured: false
heroImage: ../../assets/truenas-setup/TrueNAS_Scale_Logo_with_name.webp
tasks:
  - title: "Create TrueNAS SCALE bootable USB"
    status: "done"
    priority: "high"
  - title: "Install TrueNAS SCALE to NVMe boot drive"
    status: "done"
    priority: "high"
  - title: "Configure mirrored ZFS pool (2x 18TB N300)"
    status: "done"
    priority: "high"
  - title: "Create datasets with appropriate record sizes"
    status: "done"
    priority: "high"
  - title: "Configure SMB shares for Windows access"
    status: "done"
    priority: "high"
  - title: "Set up user accounts and permissions"
    status: "done"
    priority: "high"
  - title: "Set static IP address"
    status: "done"
    priority: "high"
  - title: "Configure automatic SMART tests and ZFS scrubs"
    status: "done"
    priority: "medium"
  - title: "Configure email alerts for pool health"
    status: "done"
    priority: "medium"
  - title: "Install Tailscale for remote administration"
    status: "done"
    priority: "high"
  - title: "Set up Cloudflare tunnels (cloudflared)"
    status: "done"
    priority: "high"
  - title: "Configure public subdomains for each service"
    status: "done"
    priority: "high"
  - title: "Recover and access data from old Buffalo NAS drives"
    status: "done"
    priority: "high"
  - title: "Robocopy all Buffalo data to /tank/buffalo"
    status: "done"
    priority: "high"
  - title: "Reorganize and rename media for Jellyfin"
    status: "done"
    priority: "high"
  - title: "Import family photos and videos into Immich"
    status: "done"
    priority: "high"
  - title: "Set up UPS monitoring"
    status: "todo"
    priority: "medium"
  - title: "Implement offsite backup (Backblaze B2)"
    status: "todo"
    priority: "medium"
milestones:
  - title: "TrueNAS installed and web UI accessible"
    completed: true
  - title: "ZFS pool healthy and shares reachable from network"
    completed: true
  - title: "Remote access configured (Tailscale + Cloudflare)"
    completed: true
  - title: "Buffalo NAS data fully migrated"
    completed: true
  - title: "All services live with public tunnel access"
    completed: true
  - title: "Monitoring and alerts configured"
    completed: true
  - title: "Offsite backup implemented"
    completed: false
---

The software side of the home NAS project. The [Home NAS Build](/projects/home-nas-build/) covers the hardware; this picks up from first boot through ongoing maintenance.

## Initial Setup

TrueNAS SCALE installed cleanly onto the WD Blue SN550 NVMe. After confirming the web UI was accessible, the first priority was setting a static IP — DHCP means the dashboard address can change after a reboot, which gets annoying fast.

The ZFS mirror pool came up without issues. Both 18TB N300 drives were recognized immediately and the pool configuration was straightforward through the UI.

## Storage Layout

```
Pool: tank (mirror)
├── /tank/media
│   ├── movies
│   ├── shows
│   └── audiobooks    — Audiobookshelf library
├── /tank/photos        — Immich library
└── /tank/buffalo       — raw clone of both old Buffalo NAS drives
```

## Network and Remote Access

Two layers of remote access are in place, serving different purposes.

**Tailscale** is installed for direct access to the TrueNAS dashboard and anything that doesn't work well through a public tunnel. It handles administrative tasks — managing datasets, checking pool health, reviewing logs — and serves as the fallback for bandwidth-heavy operations. No port forwarding required.

**Cloudflare Tunnel** (`cloudflared`) exposes the three self-hosted services publicly via subdomains under `harrisonsmith.me`:

- `jellyfin.harrisonsmith.me`
- `immich.harrisonsmith.me`
- `audiobookshelf.harrisonsmith.me`

The TrueNAS dashboard is not exposed through Cloudflare — administration stays Tailscale-only. Each service uses its own native authentication, which keeps things simpler than adding a Cloudflare Access layer in front of everything. The tradeoff is that each app manages its own security, but all three handle this adequately.

Cloudflare tunnels have a connection timeout that becomes a problem for large file uploads. The Immich project ran into this when uploading iPhone videos — see the [Immich project page](/projects/immich/) for the full details and the Tailscale workaround.

## Why TrueNAS SCALE?

ZFS is one reason: checksumming, copy-on-write snapshots, and silent data corruption detection matter for long-term storage. But the app ecosystem and web UI were the main reasons to go with TrueNAS over a bare Debian + Samba setup. Deploying Jellyfin or Immich takes minutes from the catalog rather than an afternoon of Docker compose debugging.

## Buffalo NAS Migration

A major part of this project was recovering data from two Buffalo NAS drives that had been sitting unused for roughly eight years:

![Buffalo LinkStation Duo](../../assets/truenas-setup/Buffalo_Linkstation_Duo.jpg)
![Buffalo TeraStation Home](../../assets/truenas-setup/Buffalo_TeraStation.webp)

- **Buffalo LinkStation Duo 6TB** — a 6-bay unit that was full
- **Buffalo TeraStation Home 2TB** (`HS-D2.0TGL/R5`) — also at capacity

Both admin passwords were unknown and had to be reset through the hardware recovery process. Getting Windows to connect to the older TeraStation was its own obstacle: it only supports SMB1, which Windows disables by default. Had to re-enable SMB1 specifically for that connection.

Once both drives were accessible, `robocopy` cloned the full contents of each to `/tank/buffalo`. The transfer ran for many hours. The drives contained:

- Terabytes of movies and TV shows
- Years of family photos and videos
- Backups of old computers, many of which also contained photo libraries

From `/tank/buffalo`, the media went to `/tank/media` and the photos went through the Immich import pipeline. See the [Jellyfin](/projects/jellyfin/) and [Immich](/projects/immich/) pages for how each of those was handled.

## Self-Hosted Services

| Service | URL | Purpose |
|---------|-----|---------|
| [Jellyfin](/projects/jellyfin/) | `jellyfin.harrisonsmith.me` | Media server with GPU transcoding |
| [Immich](/projects/immich/) | `immich.harrisonsmith.me` | Photo and video library |
| [Audiobookshelf](/projects/audiobookshelf/) | `audiobookshelf.harrisonsmith.me` | Audiobook server |

## Backup Strategy (Pending)

The NAS is primary storage, not a backup. A 3-2-1 backup strategy is still being evaluated:

- **3 copies** of important data
- **2 different media types**
- **1 offsite copy**

Backblaze B2 is the leading option for offsite cloud backup via TrueNAS's built-in cloud sync tasks.
