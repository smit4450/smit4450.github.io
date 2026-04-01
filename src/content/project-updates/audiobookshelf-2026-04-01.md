---
projectId: "audiobookshelf"
title: "Audiobookshelf up with Audible library imported"
date: "2026-04-01"
summary: "Deployed Audiobookshelf, used Libation to export the Audible library, and added everything to the NAS. Accessible at audiobookshelf.harrisonsmith.me."
---

Last service to add. The NAS already had Jellyfin for video and Immich for photos — audiobooks were the remaining gap.

## Libation

Audible DRM (AAX format) means the files you "own" on Audible can't be played outside Amazon's apps without some work. **Libation** is a Windows desktop app that handles this cleanly: authenticate with your Audible account, it shows your full library, you select what to download, and it outputs standard M4B files with the DRM removed.

Download and setup took maybe 10 minutes. Let it run through the full library and moved the output files to `/tank/audiobooks`.

## Audiobookshelf deployment

Deployed from the TrueNAS app catalog. Pointed the library path at `/tank/audiobooks`. Audiobookshelf scanned the folder, pulled metadata from Audible and Open Library, and the library came up with cover art and chapter markers intact for everything.

## Cloudflare tunnel

Added the `audiobookshelf.harrisonsmith.me` ingress rule to the existing cloudflared tunnel configuration. Tested remote access — works cleanly. The Audiobookshelf mobile app supports adding a custom server URL, so accessing the library from a phone works the same as any of the other services.

All three services are now live: Jellyfin, Immich, and Audiobookshelf — all on `harrisonsmith.me` subdomains, all using their own native auth, all accessible from anywhere.
