---
projectId: "truenas-setup"
title: "TrueNAS installed, ZFS pool up, static IP set"
date: "2026-03-20"
summary: "First boot after hardware hand-off. TrueNAS SCALE installed to the NVMe, mirrored ZFS pool configured across both 18TB drives, SMB shares working, and a static IP locked in."
---

Hardware handed off from the [NAS build](/projects/home-nas-build/) today. First order of business was getting TrueNAS SCALE onto the WD Blue SN550 — made a bootable USB, booted from it, and the installer ran without any surprises.

## First boot

Web UI came up on the DHCP-assigned address. First real task was setting a static IP so the address doesn't change after a reboot. Set it through the TrueNAS network configuration screen — straightforward.

## ZFS pool

Both 18TB N300 drives showed up immediately in the disk list. Created a mirror pool (`tank`) from the two drives, which gives 18TB usable with single-drive failure tolerance. No RAID-Z here — with only two drives, mirroring is the right call.

Created initial datasets:

- `/tank/media` — for Jellyfin (movies and shows subfolders)
- `/tank/photos` — for Immich
- `/tank/audiobooks` — for Audiobookshelf
- `/tank/buffalo` — staging area for the old Buffalo NAS data

## SMB shares

Set up SMB shares and local user accounts. Verified access from Windows — drives map cleanly, permissions look right.

## Monitoring

Scheduled weekly SMART short tests and monthly extended tests on both drives. Set up a monthly ZFS scrub. Configured email alerts for pool health events so anything critical doesn't go unnoticed.

Good foundation. Next up: remote access and getting the old Buffalo data off those drives.
