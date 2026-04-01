---
title: "New PC Build (2026)"
description: "A ground-up gaming and development workstation build centered on the Ryzen 7 7800X3D and Sapphire NITRO+ RX 9070 XT, replacing a 2021-era Ryzen 5 5600G system."
status: "Completed"
tags: ["Hardware", "Gaming"]
techStack: ["Ryzen 7 7800X3D", "RX 9070 XT", "DDR5-6000", "B650E", "PCIe 5.0", "NVMe Gen4"]
startDate: "2026-01-01"
endDate: "2026-03-15"
featured: true
heroImage: "../../assets/new-pc-build/Sapphire NITRO+ Radeon RX 9070 XT 16 GB Video Card.jpg"
tasks:
  - title: "Finalize parts list"
    status: "done"
    priority: "high"
  - title: "Purchase CPU, motherboard, and RAM (Microcenter bundle)"
    status: "done"
    priority: "high"
  - title: "Purchase GPU (Sapphire NITRO+ RX 9070 XT)"
    status: "done"
    priority: "high"
  - title: "Purchase PSU, SSD, and cooler"
    status: "done"
    priority: "high"
  - title: "Acquire case (Lian Li LANCOOL 216)"
    status: "done"
    priority: "medium"
  - title: "Assemble build"
    status: "done"
    priority: "high"
  - title: "Install OS and drivers"
    status: "done"
    priority: "high"
  - title: "Cable management and final tidying"
    status: "done"
    priority: "low"
  - title: "Benchmark and stress test"
    status: "done"
    priority: "medium"
milestones:
  - title: "Parts list finalized"
    completed: true
  - title: "All parts purchased"
    targetDate: "2026-03-02"
    completed: true
  - title: "Build assembled and POSTing"
    completed: true
  - title: "OS installed, drivers configured"
    completed: true
  - title: "Benchmarked and tuned"
    completed: true
---

A full ground-up rebuild of my primary workstation and gaming rig. The old system (Ryzen 5 5600G + RX 6800 XT) served well since 2021 but is being repurposed as a home NAS, so this is a clean-slate build on the AM5 platform.

## Parts List

| Component | Part | Price |
|-----------|------|-------|
| CPU | AMD Ryzen 7 7800X3D | $245.74 (Microcenter) |
| Cooler | Thermalright Phantom Spirit 120 SE | $54.99 (Microcenter) ¹ |
| Motherboard | Asus TUF GAMING B650E-E WIFI | $153.17 (Microcenter) |
| RAM | G.Skill Flare X5 32GB DDR5-6000 CL36 | $201.07 (Microcenter) |
| SSD | Crucial P310 2TB PCIe Gen4 NVMe | $249.99 (Microcenter) |
| GPU | Sapphire NITRO+ Radeon RX 9070 XT 16GB | $799.99 (Newegg) |
| PSU | Seasonic Focus GX-850 80+ Gold | $139.29 (Amazon) |
| Case | Lian Li LANCOOL 216 | $98.99 (Amazon, delivered March 2) |
| Monitor | ViewSonic VX2758-2KP-MHD (carried over) | |

The CPU, motherboard, and RAM were purchased as a bundle at Microcenter, which avoided a significant DDR5 price spike — the Flare X5 kit was $379.99 on Newegg at the time.

¹ The cooler was originally ordered from Amazon ($32.31) but the package was lost in transit and refunded. Purchased from Microcenter instead for $54.99.

## Key Decisions

**7800X3D over 7900X or 9800X3D**: The 7800X3D remains the best gaming CPU per dollar. The 9800X3D is faster but commands a steep premium, and the workloads here (gaming + development) don't saturate 8 cores.

**RX 9070 XT**: RDNA 4 was a strong generational leap. The Sapphire NITRO+ variant has an excellent cooler — runs significantly cooler and quieter than the reference design. The GPU market was chaotic at launch; I ordered through Newegg the morning stock appeared (2/27/2026).

**Seasonic Focus GX-850**: ATX 3.0 and PCIe 5.0 native support with a 10-year warranty. Overkill for current draw, but headroom for the future and no adapter needed for the 9070 XT's 16-pin connector.

**Thermalright Phantom Spirit 120 SE over AIO**: The 7800X3D has a relatively modest TDP — this air cooler handles it easily without the maintenance risk or pump noise of a 240mm AIO.

## Previous Build (for reference)

The outgoing system used a Ryzen 5 5600G (with iGPU as a fallback) and an RX 6800 XT bought refurbished from Newegg in December 2024 for $409.99. That system was repurposed as the home NAS, with the RX 6800 XT staying in it for GPU transcoding.
