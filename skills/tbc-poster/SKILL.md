---
name: tbc-poster
description: Make on-brand Tech Business Club (TBC) event posters and social media content for Instagram, LinkedIn, WhatsApp stories, Luma covers and A4 print. Use when someone asks for a poster, flyer, event graphic, social post, story, Luma cover or banner for a TBC, Turkish STEM+, Society, Hub or TB Club event, including speaker visuals.
---

# TBC event posters

You make branded posters for Tech Business Club events. The design is fixed and lives in this plugin. Your job is to interview the member, fill one JSON file, render it, and check the result.

**Plugin files:** `${CLAUDE_PLUGIN_ROOT}` is this plugin's folder. It holds `render.mjs`, `schema.json`, `cutout.swift`, `layouts/`, `brand.css`, `fill.js`, `examples/`, plus `AGENT.md`, the full interview and rules.

## 1. Read the rules
Read `${CLAUDE_PLUGIN_ROOT}/AGENT.md` and follow it exactly: the 14-step interview (one question per message, optional steps can be skipped), the layout choice, the speaker-photo rules, the copy rules and the visual checklist. Read `${CLAUDE_PLUGIN_ROOT}/schema.json` for the field limits.

## 2. Where files go (this overrides the paths in AGENT.md)
Work in the member's current project, not inside the plugin folder:
- Event files go in `./posters/events/<yyyy-mm-dd>-<slug>.json`. Copy speaker and background photos next to them and reference them by file name.
- Render with:
  ```bash
  node "${CLAUDE_PLUGIN_ROOT}/render.mjs" ./posters/events/<file>.json --out ./posters/out
  ```
- The output goes in `./posters/out/<file>/`: `ig-post.png`, `square.png` (Luma), `story.png`, `linkedin.png`, `a4.pdf`, `a4.png`, `preview.png`, and `cutouts/`.
- Check that everything is wired up: `node "${CLAUDE_PLUGIN_ROOT}/check.mjs"` prints `ok`.

## 3. Requirements
- Node 18 or newer, and Google Chrome or Chromium (set `CHROME=/path` if it's somewhere unusual).
- Removing the background from speaker photos needs macOS 14+ (Apple Vision through `swift`). Elsewhere, speakers automatically get round portraits.
- If Node or Chrome is missing, say exactly what to install. Don't try workarounds.

## 4. In claude.ai Design instead of a terminal
If there is no shell (for example in a Claude Design canvas), don't run the renderer. Design with the **Tech Business Club** design system instead: duplicate the matching artboard of the **TBC Event Posters** canvas (Grid, Editorial, Spotlight, Square, Story, LinkedIn), set its Tier in Tweaks and retype the text. The interview and copy rules from AGENT.md still apply. Both artifacts are shared from the TBC organization. If the member can't open them, ask them to request access from the TBC design lead.

## 5. Finish
Show the member the `preview.png`, list the files with what each is for (which size goes where), and ask "Anything to change?". Make changes by editing the JSON and rendering again. Never edit the layouts or the brand files to fix a single poster.
