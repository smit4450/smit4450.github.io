---
title: "TrueNAS SCALE Setup"
description: "Software configuration of the home NAS: installing TrueNAS SCALE, configuring a mirrored ZFS pool across two 18TB drives, setting up network shares, and running self-hosted services."
status: "Planning"
tags: ["Homelab", "Software", "Self-Hosted"]
techStack: ["TrueNAS SCALE", "ZFS", "SMB", "NFS", "Docker", "VAAPI", "Jellyfin", "Linux"]
startDate: "2026-04-01"
featured: false
tasks:
  - title: "Create TrueNAS SCALE bootable USB"
    status: "todo"
    priority: "high"
  - title: "Install TrueNAS SCALE to NVMe boot drive"
    status: "todo"
    priority: "high"
  - title: "Configure mirrored ZFS pool (2x 18TB N300)"
    status: "todo"
    priority: "high"
  - title: "Create datasets with appropriate record sizes"
    status: "todo"
    priority: "high"
  - title: "Configure SMB shares for Windows access"
    status: "todo"
    priority: "high"
  - title: "Set up user accounts and permissions"
    status: "todo"
    priority: "high"
  - title: "Configure automatic SMART tests and ZFS scrubs"
    status: "todo"
    priority: "medium"
  - title: "Set up UPS monitoring (if applicable)"
    status: "todo"
    priority: "medium"
  - title: "Configure email alerts for pool health"
    status: "todo"
    priority: "medium"
  - title: "Install Jellyfin and configure library"
    status: "todo"
    priority: "medium"
  - title: "Enable VAAPI GPU transcoding for Jellyfin (RX 6800 XT)"
    status: "todo"
    priority: "medium"
  - title: "Deploy remaining self-hosted apps (Tailscale, etc.)"
    status: "todo"
    priority: "low"
  - title: "Document backup strategy (3-2-1)"
    status: "todo"
    priority: "medium"
milestones:
  - title: "TrueNAS installed and web UI accessible"
    completed: false
  - title: "ZFS pool healthy and shares reachable from network"
    completed: false
  - title: "Monitoring and alerts configured"
    completed: false
  - title: "First backup cycle completed"
    completed: false
---

The software side of the home NAS project. Once the [Home NAS Build](/projects/home-nas-build/) has the hardware ready, this project covers everything from the TrueNAS SCALE installation through ongoing maintenance setup.

## Why TrueNAS SCALE?

TrueNAS SCALE (the Linux-based variant) is chosen over TrueNAS CORE (FreeBSD) for two reasons:

1. **Docker/App support** — SCALE runs Docker containers natively, making it easy to add self-hosted services (media server, Tailscale, etc.) without a separate VM or machine
2. **Active development** — iXsystems has been moving focus to SCALE; CORE is in maintenance mode

The ZFS filesystem is the core reason for TrueNAS over a simpler Samba setup: checksumming, copy-on-write snapshots, and the ability to detect silent data corruption are critical for long-term storage integrity.

## Storage Design

```
Pool: tank (mirror)
├── /tank/media          — video files, record size: 1M
├── /tank/documents      — documents and backups, record size: 128K (default)
└── /tank/timemachine    — macOS Time Machine target (if applicable)
```

ZFS record size tuning matters: large sequential files (video) benefit from 1MB record size; small random-access files (databases, general documents) should stay at the 128KB default.

## Self-Hosted Services

**Planned:**

- **Jellyfin** — media server for local (and remote via Tailscale) video streaming. The RX 6800 XT stays in the NAS specifically for this: VAAPI hardware transcoding on RDNA 2 is well-supported on Linux and handles simultaneous 1080p remuxes without breaking a sweat. Without it, the 5600G's iGPU would become a bottleneck quickly.
- **Tailscale** — zero-config VPN for remote access without port forwarding. Pairs with Jellyfin for access outside the home network.

**Under consideration:**

- **Miniflux** — self-hosted RSS reader
- **Vaultwarden** — self-hosted Bitwarden-compatible password manager

Core NAS functionality (pool, shares, monitoring) takes priority before any apps are deployed.

## GPU Transcoding Setup

The RX 6800 XT is retained in the NAS hardware specifically for hardware-accelerated transcoding. On TrueNAS SCALE, this requires passing the GPU device into the Jellyfin Docker container:

- TrueNAS SCALE exposes `/dev/dri/renderD128` (the VAAPI render node) for AMD GPUs
- The Jellyfin container needs the device mapped and the `render` group GID matched
- In TrueNAS SCALE's app configuration, this is done via the "GPU Configuration" section when deploying the Jellyfin app from the catalog, or manually via the Docker compose equivalent

The RX 6800 XT (RDNA 2) supports HEVC, H.264, AV1 decode, and H.264/HEVC encode via VAAPI — sufficient to handle transcoding for any realistic home media library.

## Backup Strategy (3-2-1)

The NAS itself is not a backup — it's primary storage. A proper 3-2-1 backup plan is required:

- **3 copies** of important data
- **2 different media types**
- **1 offsite copy**

Options being evaluated: Backblaze B2 (cheap object storage) for offsite cloud backup via TrueNAS's built-in cloud sync tasks.
