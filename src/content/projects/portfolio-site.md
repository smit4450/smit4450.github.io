---
title: "Portfolio Site"
description: "This website — a personal portfolio and project tracker built with Astro, designed to be fast, maintainable, and entirely driven by markdown files."
status: "Active"
tags: ["Web", "Frontend"]
techStack: ["Astro", "TypeScript", "MDX", "GitHub Actions", "GitHub Pages"]
startDate: "2024-12-01"
githubUrl: "https://github.com/smit4450/smit4450.github.io"
demoUrl: "https://smit4450.github.io"
featured: false
tasks:
  - title: "Set up Astro project and deploy pipeline"
    status: "done"
    priority: "high"
  - title: "Build homepage with experience and skills"
    status: "done"
    priority: "high"
  - title: "Replace blog with projects section"
    status: "done"
    priority: "high"
  - title: "Add project detail pages with tasks and devlog"
    status: "done"
    priority: "high"
  - title: "Add category tag filtering to projects overview"
    status: "done"
    priority: "medium"
  - title: "Improve mobile layout and responsiveness"
    status: "todo"
    priority: "medium"
  - title: "Add dark mode toggle"
    status: "todo"
    priority: "low"
milestones:
  - title: "Initial deploy with homepage"
    targetDate: "2025-01-01"
    completed: true
  - title: "Projects section live"
    targetDate: "2025-04-01"
    completed: true
  - title: "Content fully populated"
    targetDate: "2025-06-01"
    completed: false
---

This portfolio site is itself a project worth tracking. It started as a standard Astro starter template and has been progressively customized to serve as both a professional portfolio and a personal project tracker.

## Goals

- **Zero maintenance overhead** — content is plain markdown files, no CMS or database
- **Fast by default** — Astro's island architecture means zero JavaScript shipped unless needed
- **Self-documenting** — the projects section tracks its own development in real time

## Stack Decisions

**Astro** was chosen over Next.js or Gatsby because the site is primarily static content — no user authentication, no dynamic data fetching at runtime. Astro's content collections provide type-safe frontmatter without requiring a headless CMS.

**GitHub Pages + Actions** for hosting and CI/CD keeps the entire stack free and the deploy pipeline in the same place as the source code.

## Projects System Design

The most interesting part of this site is the custom projects system that replaced the default blog. Each project is a markdown file with structured frontmatter for tasks, milestones, and metadata. A separate `project-updates` collection handles devlog entries, linked to projects by ID.

This gives a clean separation: structured data in frontmatter, prose in the markdown body, and chronological updates as separate files.
