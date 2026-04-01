---
title: "Resin 3D Printing Setup"
description: "Building a safe and contained resin 3D printing workspace for printing D&D miniatures, centered on the Anycubic Photon Mono M7 inside a ventilated grow tent enclosure."
status: "Active"
tags: ["Hardware", "Hobby"]
techStack: ["Anycubic Photon Mono M7", "MSLA Resin", "ELEGOO Mercury Plus 2.0", "AC Infinity CLOUDLINE PRO T4"]
startDate: "2026-03-25"
heroImage: "../../assets/resin-3d-printing/Anycubic Photon Mono M7.webp"
featured: false
tasks:
  - title: "Purchase Anycubic Photon Mono M7"
    status: "done"
    priority: "high"
  - title: "Purchase ELEGOO Mercury Plus 2.0 wash and cure machine"
    status: "done"
    priority: "high"
  - title: "Purchase VIVOSUN S3018 grow tent"
    status: "done"
    priority: "high"
  - title: "Purchase AC Infinity CLOUDLINE PRO T4 fan"
    status: "done"
    priority: "high"
  - title: "Purchase duct reducer adapter (5\" to 4\")"
    status: "done"
    priority: "medium"
  - title: "Purchase IPA and nitrile gloves"
    status: "done"
    priority: "high"
  - title: "Assemble grow tent and place equipment inside"
    status: "done"
    priority: "high"
  - title: "Install CLOUDLINE PRO and connect duct reducer"
    status: "done"
    priority: "high"
  - title: "Purchase duct and window adapter"
    status: "todo"
    priority: "high"
  - title: "Complete ventilation run to window"
    status: "todo"
    priority: "high"
  - title: "First print test (exposure calibration)"
    status: "todo"
    priority: "high"
  - title: "Print first D&D miniatures"
    status: "todo"
    priority: "medium"
milestones:
  - title: "All core equipment purchased and assembled"
    completed: true
  - title: "Ventilation fully ducted to window"
    completed: false
  - title: "First successful print"
    completed: false
  - title: "First D&D miniatures printed"
    completed: false
---

A resin 3D printing setup built specifically for printing D&D miniatures. Resin printing (MSLA) is the right choice for miniatures over FDM — the layer resolution is an order of magnitude finer, which matters a lot for small-scale detail like faces, hands, and armor texture.

## Equipment

| Item | Notes |
|------|-------|
| Anycubic Photon Mono M7 | MSLA printer, came with 2kg of free resin |
| ELEGOO Mercury Plus 2.0 | Wash and cure station |
| VIVOSUN S3018 Grow Tent | 30"×18"×36" enclosure for fume containment |
| AC Infinity CLOUDLINE PRO T4 | Inline fan for active ventilation |
| Vent Systems 5" to 4" Reducer | Duct adapter for the fan outlet |
| MaxTite IPA 99.9% | Wash solvent |
| MedPride Nitrile Gloves | Required PPE for handling uncured resin |

## Enclosure and Ventilation

Uncured resin fumes are toxic and should not be breathed. The standard DIY solution — and the one used here — is a grow tent. Grow tents are airtight fabric enclosures designed for hydroponic setups, which makes them a natural fit: they have built-in duct ports, are lightproof (useful for resin), and are inexpensive.

The VIVOSUN S3018 fits both the Photon Mono M7 and the Mercury Plus 2.0 with room to work. The AC Infinity CLOUDLINE PRO T4 pulls air from inside the tent through the 5"-to-4" reducer adapter and out through ducting to a window. The CLOUDLINE PRO has programmable speed control and runs quietly — it's the same fan platform used in serious grow setups.

The missing piece is the duct run itself and a window adapter to seal the exit point. Once that's in place, the ventilation loop is complete and it's safe to print.

## Why Resin for Miniatures?

FDM printers (the kind that melt plastic filament) are great for larger prints but struggle with fine detail at miniature scale. The layer heights on even a well-tuned FDM printer are visible on a 28mm figure. MSLA resin printers cure entire layers at once using a masked LCD, typically at 0.05mm layer height or finer. The surface finish is smooth enough that mold lines and layer artifacts are minimal.

The Photon Mono M7 specifically has a 10" mono LCD and a 9K resolution screen — more than enough for detailed miniature work.
