---
title: "Home NAS Build"
description: "Repurposing the old Ryzen 5 5600G system into a home NAS by adding two 18TB Toshiba N300 drives — the hardware half of a two-project homelab effort."
status: "Completed"
tags: ["Hardware", "Homelab"]
techStack: ["Ryzen 5 5600G", "RX 6800 XT", "B550", "DDR4-3600", "Toshiba N300 18TB", "ZFS", "SATA"]
startDate: "2026-03-01"
endDate: "2026-03-20"
featured: false
tasks:
  - title: "Purchase NAS drives (2x Toshiba N300 18TB)"
    status: "done"
    priority: "high"
  - title: "Keep RX 6800 XT in system for GPU transcoding"
    status: "done"
    priority: "medium"
  - title: "Install drives and verify SATA connections"
    status: "done"
    priority: "high"
  - title: "Verify all drives spin up and BIOS detects them"
    status: "done"
    priority: "high"
  - title: "Confirm GPU output works for initial TrueNAS install"
    status: "done"
    priority: "medium"
  - title: "Hand off to TrueNAS Setup project"
    status: "done"
    priority: "medium"
milestones:
  - title: "Drives purchased"
    targetDate: "2026-03-01"
    completed: true
  - title: "Physical build complete — drives installed and detected"
    completed: true
  - title: "System hands off to TrueNAS Setup"
    completed: true
---

The old Ryzen 5 5600G desktop repurposed as a home NAS. The B550 board's six SATA ports make it well-suited for drive expansion, and the 5600G's low idle power draw keeps it economical to run 24/7.

## Hardware

The base system is the existing build:

| Component | Part |
|-----------|------|
| CPU | AMD Ryzen 5 5600G |
| Motherboard | MSI B550 GAMING GEN3 |
| RAM | G.Skill Ripjaws V 16GB DDR4-3600 |
| GPU | MSI Radeon RX 6800 XT Gaming X Trio 16GB (retained for transcoding) |
| Boot drive | WD Blue SN550 1TB NVMe (OS drive for TrueNAS) |
| Case | Deepcool MACUBE 310 |
| PSU | EVGA 650 BQ |

**New additions:**

| Component | Part | Price |
|-----------|------|-------|
| NAS drive × 2 | Toshiba N300 18TB 7200RPM CMR | $368.99 × 2 (Microcenter) |

The Seagate IronWolf 12TB drives on the original PCPartPicker list were out of stock at Best Buy. The Toshiba N300 18TB was in stock at Microcenter and is a well-regarded CMR NAS drive — the extra capacity at similar price-per-TB was an easy upgrade.

## Storage Layout

The two 18TB drives will be configured as a **mirrored ZFS pool** (RAID-1 equivalent) in TrueNAS, giving:

- **18TB usable** with full redundancy
- Single drive failure tolerance
- No RAID-Z1 striping risk with only two drives

The WD Blue SN550 (1TB NVMe) serves as the TrueNAS OS/boot drive and ZFS metadata/cache.

## Why Not a Dedicated NAS Device?

Purpose-built NAS units (Synology, QNAP) are convenient but expensive for the storage capacity needed. Repurposing the existing PC keeps the cost to just the drives ($738 total), reuses hardware that would otherwise sit idle, and gives full control over the software stack — particularly important for running TrueNAS SCALE and potentially Docker containers alongside the NAS.

## RX 6800 XT — Staying for GPU Transcoding

The RX 6800 XT is staying in the system. RDNA 2 has solid VAAPI support on Linux, which TrueNAS SCALE can expose to Docker containers. The primary use case is hardware-accelerated transcoding in Jellyfin, which makes a significant difference for on-the-fly remuxing and format conversion — the 5600G's integrated graphics would struggle with simultaneous transcodes at 1080p or higher.

Beyond Jellyfin, having a discrete GPU available opens the door to other GPU-accelerated workloads on the NAS if needed down the road.
