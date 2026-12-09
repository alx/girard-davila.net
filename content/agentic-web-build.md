---
title: "Build a website from Signal"
description: "Message a chatbot on Signal and it builds your static website — Hugo, Sveltia CMS, GitHub Pages."
---

You message a chatbot on Signal. It builds your website — a static Hugo site you edit with Sveltia CMS and publish on GitHub Pages.

No coding required. You describe the website you want; the chatbot builds it in phases: setup, pages, images, embeds, style, publish.

## How it works

```
Your phone ──Signal──▶ signal-cli-rest-api ──▶ Hermes agent
                                                  │
                                                  ▼
                                        builds the site ──▶ GitHub Pages
```

The chatbot is a Hermes agent, reachable only through Signal. The agent is limited to website-building skills — it will not invent content, facts, images, or licenses.

## The channel

Signal connects your phone to the Hermes agent through a local [signal-cli-rest-api](https://github.com/bbernhard/signal-cli-rest-api) container:

1. The container runs locally and exposes an HTTP API (tailnet only, never public).
2. The agent DM connect is the number you use to message the agent — it responds to that number's DMs and ignores everyone else.
3. Groups are disabled. The agent responds to DMs only.
4. Signal caps messages at 8,000 characters; the agent splits longer replies into numbered chunks automatically.

Full setup steps are in the process repo (`docs/01-channel-signal.md`).

## The stack

| Layer | Choice | Why |
|---|---|---|
| Static HTML | Hugo | Fast, single binary, no server |
| Content admin | Sveltia CMS | Git-backed admin over your repo; no backend server |
| Hosting | GitHub Pages | Free, versioned, CI via Actions |
| Channel | Signal | End-to-end encrypted, no new accounts |

## The phases

You ask for one phase or the whole pipeline. Nothing is invented — the agent asks for missing input.

**Phase 0 — Init / setup.** "Set up a site called acme." The agent creates the Hugo site, writes the config, initialises git, creates the GitHub repo, wires the Pages workflow, adds Sveltia CMS, and scaffolds pages.

**Phase 1 — Create pages.** "Add an about page." The agent writes the content file with front matter, adds it to the menu, keeps the copy literal.

**Phase 2 — Images.** "Add a hero image." The agent finds a licensed source (Wikimedia Commons, Unsplash, Pexels) or your own images in `static/`, downloads and optimises, embeds with alt text, credits the source on the page. Never hotlinks, never unknown licenses.

**Phase 3 — Embeds.** "Embed the launch video." The agent embeds YouTube, Vimeo, X/Twitter, Spotify, CodePen and similar — official snippets, responsive, lazy-loaded.

**Phase 4 — Style / layout.** "Make the hero darker." The agent edits CSS and theme, respects the LLM-UI best practices below, and checks the page at 375px, 768px, 1024px and 1440px.

**Phase 5 — Publish.** "Publish." The agent runs `hugo build`, commits, pushes to `main`, and GitHub Actions deploys to Pages. It reports the live URL.

## The agent's limited skills

| Skill | What it does |
|---|---|
| `site.init` | Create the Hugo site, theme, config, git repo, Pages workflow |
| `site.pages` | Create and edit content pages |
| `site.images` | Find, download, optimise and embed images (licensed only) |
| `site.embeds` | Embed external content (video, music, posts) |
| `site.style` | Edit CSS, theme and layout |
| `site.build` | Run `hugo build` and check the output |
| `site.publish` | Commit and push — after your confirmation |

Safety rails: no secrets in commits, no push to `main` without confirmation, no invented content, no images without license, always build before publishing.

## LLM-UI best practices

The agent follows these when building every page:

- **Hallmark floor:** contrast ≥ 4.5:1, visible focus states, reduced motion, no invented facts, mobile layout check, no empty frames.
- **No AI slop:** no monospace "eyebrow" labels, no purple/indigo gradients, no pulsing badges, no emojis as icons, no card inception, no marketing copy ("Elevate", "Supercharge"), no context leakage ("Built with Hugo" in user copy).
- **Checklist:** no emojis as icons; `cursor-pointer` on clickable elements; light-mode contrast 4.5:1; focus visible; reduced motion; responsive at 375/768/1024/1440px; no clipped text.

## Worked example

> **You:** "Set up a site called acme."
>
> **Agent:** Creates the site, git repo and Pages workflow, adds Sveltia CMS, scaffolds pages, replies with the repo location.
>
> **You:** "Add a hero image."
>
> **Agent:** Finds a Wikimedia Commons image (CC0), downloads and optimises it, embeds with alt text, credits the source on the page.
>
> **You:** "Publish."
>
> **Agent:** Runs `hugo build`, confirms the changes, pushes to `main`, reports the live URL.

## Process repo

Every step is stored in the `agentic-web-build` repo — the channel setup, stack, phases, skills spec, LLM-UI practices, security notes and example configs (`config/`). It lives at `/home/alx/code/agentic-web-build/` and is stored in the private `alx/agentic-web-build` repository on the Gitea instance — not published publicly.

**Sources:** [Hermes Signal docs](https://hermesagent.com/docs/user-guide/messaging/signal) · [Hallmark](https://github.com/Nutlope/hallmark) · [ui-ux-pro-max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) · [LLM UI Smells](https://gist.github.com/birep/bb865b2799d3f86d55fde62d7911afbb)
