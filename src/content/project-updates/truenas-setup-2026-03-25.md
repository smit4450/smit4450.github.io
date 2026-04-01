---
projectId: "truenas-setup"
title: "Buffalo NAS drives recovered — robocopy transfer running"
date: "2026-03-25"
summary: "Got both old Buffalo NAS drives online after resetting admin passwords. Had to re-enable SMB1 on Windows for the older TeraStation. Robocopy transfer to /tank/buffalo is running."
---

This was the part of the project I was most uncertain about. Both Buffalo NAS drives had been sitting unplugged for roughly eight years. Admin passwords were unknown on both. No guarantee the drives or data were still intact.

## The drives

- **Buffalo LinkStation Duo 6TB** — spun up fine. Admin password recovery on these is a documented process (hold the reset button, factory resets the admin credentials). Got into the web UI without much trouble.
- **Buffalo TeraStation Home 2TB** (`HS-D2.0TGL/R5`) — also spun up. Same reset process. The complication here was getting Windows to actually connect.

## SMB1 headache

The TeraStation is old enough that it only supports SMB1. Windows disables SMB1 by default now (security reasons — SMB1 has well-known vulnerabilities). To connect, I had to enable it through Windows Features:

**Control Panel → Programs → Turn Windows features on or off → SMB 1.0/CIFS File Sharing Support**

Enabling it requires a reboot. After that, the TeraStation appeared in network discovery and I could browse the shares. I'll disable SMB1 again once the transfer is done.

## What's on the drives

The drives had been used as a household media and backup server. Contents were roughly:

- Terabytes of movies and TV shows ripped over the years
- Family photos and videos going back ~26 years, including photos from the early 2000s
- Full backups of several old computers, most of which contained additional photo libraries

Both drives were at capacity. A lot of this is probably duplicated across the two NAS drives and the computer backups, but I'll deal with deduplication after getting everything onto the new NAS.

## Robocopy transfer

Started a robocopy job to clone both drives to `/tank/buffalo`:

```
robocopy \\<nas-ip>\share E:\... /E /COPYALL /LOG:transfer.log
```

Running it to a local staging drive first, then will move to the NAS once I verify the transfer. Given the total volume, this is going to run overnight — probably into tomorrow.
