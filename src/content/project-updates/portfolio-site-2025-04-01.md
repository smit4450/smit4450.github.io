---
projectId: "portfolio-site"
title: "Projects section launched — blog replaced"
date: "2025-04-01"
summary: "Replaced the default Astro blog template with a full projects tracking system: tasks, milestones, devlog entries, tag filtering, and progress bars."
---

The new projects section is live. This replaces the default Astro blog template that shipped with the starter, which was filled with placeholder Lorem Ipsum posts.

## What Was Built

The system uses two Astro content collections:

- **`projects`** — one markdown file per project with structured frontmatter for tasks, milestones, tech stack, and links
- **`project-updates`** — separate markdown files for devlog entries, linked to their parent project by ID

Progress bars are calculated automatically from the task list (done / total), so they always stay in sync without manual updates.

## Features

- **Status badges** — Active, Completed, Paused, Planning with distinct colors
- **Progress bars** — auto-calculated from tasks
- **Task list** — with status icons and priority levels (High / Medium / Low)
- **Milestone timeline** — key dates with completion checkmarks
- **Devlog** — this entry, for instance
- **Tag filtering** — client-side JavaScript filters the card grid by category
- **GitHub / Demo links** — shown on both cards and detail pages

## Design Approach

Everything is plain CSS using the site's existing `--accent` and gray CSS variables. No external component library or additional npm packages. The tag filter uses a small inline `<script>` that toggles a `.hidden` class — about 20 lines of vanilla JS.
