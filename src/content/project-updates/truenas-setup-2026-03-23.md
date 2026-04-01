---
projectId: "truenas-setup"
title: "Remote access live: Tailscale and Cloudflare tunnels"
date: "2026-03-23"
summary: "Installed Tailscale for admin access and deployed cloudflared to expose all three services publicly on subdomains of harrisonsmith.me."
---

With the base TrueNAS config stable, the next step was remote access. The goal was a setup where the TrueNAS dashboard and sensitive admin functions stay private, but the self-hosted apps (Jellyfin, Immich, Audiobookshelf) are accessible from anywhere without having to VPN in just to watch a movie.

## Tailscale

Installed the Tailscale app from the TrueNAS catalog. After authenticating, the NAS appeared as a node on the Tailnet immediately. From any of my devices with Tailscale installed, I can now reach the TrueNAS web UI directly.

This is the primary method for administration and will be the fallback for anything that doesn't work well through a public tunnel — large uploads especially.

## Cloudflare Tunnel

Set up `cloudflared` as a separate app. Created a tunnel in the Cloudflare dashboard and configured ingress rules for each service using subdomains of `harrisonsmith.me` (the domain already used for this portfolio site):

- `jellyfin.harrisonsmith.me` → Jellyfin container port
- `immich.harrisonsmith.me` → Immich container port
- `audiobookshelf.harrisonsmith.me` → Audiobookshelf container port

The tunnel runs as a persistent daemon inside the container, maintains an outbound connection to Cloudflare, and routes inbound HTTPS traffic to the right container — no port forwarding or firewall rules needed.

Each service handles its own authentication. No Cloudflare Access layer for now; the native login screens for each app are sufficient and adding another auth step would make sharing with family more annoying than it's worth.

The TrueNAS dashboard is deliberately not exposed here. Admin access stays Tailscale-only.
