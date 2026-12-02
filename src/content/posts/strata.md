---
title: "Strata: A Catalog for My Fossil Collection"
description: "A self-hosted app that gives every fossil I own a permanent number, photos, an identification history, and a printed label, with help from the Paleobiology Database."
pubDate: 2026-11-07
tags: ["fossils", "self-hosting"]
draft: true
---

My fossil collection lives in two places: on shelves, and in a folder of notes about where I've collected and how to identify what I find. **Strata** is the app that ties the two together. Every specimen gets a permanent catalog number, photos, a record of where it came from, a history of what I think it is, and a printed label with a QR code that leads back to all of it.

It runs on the TrueNAS server in my house, next to the other [apps](/apps/), as one Docker container with a SQLite database.

## Numbers first, names later

The most important rule is that **every specimen gets a number, even if I don't know what it is yet**. Numbers look like `FC-00042`, they're handed out in order, and they're never reused or changed, even when an identification does. A slab with several fossils on it is `FC-00042`, and the fossils on it are `FC-00042.1`, `.2`, and so on.

Adding a specimen is built for a phone at the shelf. The next number is assigned when I save, I take photos with the phone's camera, pick the site, and tap "save & next". The site and shelf stay selected, so a run of specimens from the same trip goes quickly. The goal is about 30 seconds a specimen. For the photos I'd already taken, there's an inbox: import a whole folder, then tick the photos that show one specimen and give it a number.

The originals are kept byte for byte, but every copy the app shows is stripped of its metadata. Some of my older photos were taken at home, and a phone photo's metadata includes exactly where it was taken.

## Help with identification

Identifying fossils is the hard part, and the [Paleobiology Database](https://paleobiodb.org) (PBDB) does a lot of the work. It records which fossils have been found in which rock formations, so if I know the formation a specimen came from, the app can ask PBDB what's been found there.

For one Ordovician formation, that's 272 different taxa. That's a lot to look through, so the app ranks the genera by how often they've been recorded and shows a silhouette for each. One tap narrows the list to brachiopods, trilobites, bryozoans, crinoids, corals, or molluscs, which leaves somewhere between 10 and 40 to compare. PBDB's counts reflect where people have collected, not what's actually most common, so the ranking is a starting point, not an answer.

Picking a candidate records the identification along with how sure I am, how I got there, and a reference. Old identifications aren't overwritten; they stay in the specimen's history. They can use the qualifiers paleontologists use for uncertainty, like *cf.* ("compare with") and *indet.* ("can't tell").

There's a sanity check too. Every taxon has a known age range, and so do the rocks. If the two don't overlap, the app warns me. A belemnite, which lived in the Mesozoic, can't have come out of an Ordovician road cut, so recording one there gets a warning.

## Maps and rocks

The map shows every collecting site over satellite imagery sharp enough to make out the benches of a road cut, with layers for topography and bedrock geology. Right-click anywhere, or long-press on a phone, and it answers *what rock is here?*: the mapped formation, its age, and its rock type, from [Macrostrat](https://macrostrat.org). Google's satellite tiles can't legally be embedded, so each site also links out to Google Earth's 3D view. Each site also has a page for my notes, trip reports, and guidebook chapters, and there's a Guides section for how-to articles on preparation, identification, and storage.

## Labels and progress

Labels print on standard business-card sheets, ten to a page. Each card has the catalog number, the name, the formation and its age, the general locality, who collected it and when, and a QR code that opens the specimen's record. Tiny pieces that can't take a card get a small printed number tag in their vial or tray.

A progress page counts what's left before the collection is fully cataloged: photos without a number, specimens without photos, specimens without an identification or with a shaky one, and specimens without a label or a shelf. Each count links to the list of specimens it's counting.

## Keeping the data

Everything is in one SQLite file and a folder of photos, so backing it all up means snapshotting one folder on the server. Strata can also export the whole catalog as a spreadsheet, or as Darwin Core, the standard format museums use to share specimen records. Its coordinates are rounded to about a kilometer by default, so a shared record doesn't give away exactly where a site is. Because the fields are standard, the catalog could be shared with a biodiversity database someday.

Next, I'm considering a feature that suggests identifications from photos, as a second opinion and never as the final word.
