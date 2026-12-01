# TBC event posters: member guide

Branded posters for every event, in every size we post: Instagram, LinkedIn, WhatsApp, Luma and print.
You don't design anything. You give the AI agent the event details, it fills a JSON file, and one command renders all sizes.

![Society example](examples/previews/society-talk.png)

## 1. Pick the type: who is the event for?

| Type | Use when | Look | Logo |
|---|---|---|---|
| `society` | Open to everyone (the site's "Open to all") | Navy with red circles, STEM+ ∞ mark | Turkish STEM+ |
| `hub` | Hub members, founders and companies | Electric blue with dot grid | Tech Business Club |
| `club` | TB Club members only | Near-black navy, gold mark, iris button | Tech Business Club |

Colours, logo and badge are set automatically from the type. Never change them by hand.

## 2. Pick the layout: what is the draw?

| Layout | Best for | Photo |
|---|---|---|
| `grid` | Most events: talks, networking, workshops. The safe default. | Optional: speakers (1–3) or a venue shot |
| `editorial` | Nights that should feel like an invitation: Club dinners, galas, flagship events. | Optional: 1 speaker or an atmosphere shot |
| `spotlight` | 1–3 speakers or guests are the reason to come. | Speaker photos strongly recommended |

See them side by side in [`examples/previews/`](examples/previews/).

## 3. Collect the details

Required: **type, layout, format** (series name, e.g. "STEM Talks"), **title**, **date**, **start time**, **registration link** (Luma), and **venue + city** or "online".
Optional: start/end time (otherwise "Time TBA"), subtitle (one sentence), up to **3 speakers** (name, role, photo), a background photo, button text, language (`en` / `tr`).

Keep it short. The title should be 2–5 words (max 44 characters). It is shrunk to fit, but short titles look much better.

**Speaker photos:** the background is removed automatically (on a Mac), so speakers stand in the poster's artwork, rim-lit in the tier colour. In `spotlight` the main speaker even breaks out over the frame.
Best: waist-up or chest-up, one person, good light, simple background, at least 800 px tall.
If a cutout looks wrong, the agent can switch that speaker to a clean round portrait instead.
**Background photo** (optional): any venue or crowd shot works; it is turned into the brand colours.
Only use photos we have the right to use, and ask speakers before using their picture.

## 4. Ask the AI agent

In Claude Code (or any agent that can run commands in this repo), say:

> Make a poster for our next event using `social-templates/AGENT.md`.

The agent then **asks you one thing at a time**: who it's for, title, series, date, time, place, link, description, speakers (name, role and photo for each), background photo, layout, language and button text.
Answer "skip" for anything you don't want on the poster. You can also give several answers at once, and it will only ask for what's missing.
At the end it shows a summary, renders the posters, and shows you the preview.
Ask for changes in plain words: "shorter title", "use spotlight with this photo", "Turkish version".

If you prefer to do it yourself: copy an example from `examples/`, edit it, then run

```bash
node social-templates/render.mjs social-templates/events/my-event.json
```

You need Node 18+ and Google Chrome installed. Nothing else.

## 5. What you get

In `social-templates/out/<name>/`:

| File | Size | Post it on |
|---|---|---|
| `ig-post.png` | 1080×1350 | Instagram feed, LinkedIn feed (portrait) |
| `square.png` | 1080×1080 | **Luma event cover**, Instagram square, WhatsApp |
| `story.png` | 1080×1920 | Instagram / WhatsApp story |
| `linkedin.png` | 1200×627 | LinkedIn / X link and event banner |
| `a4.pdf` + `a4.png` | A4 | Printing, PDF attachments |
| `preview.png` | all sizes | Checking only, don't post |

## 6. Check before posting

- [ ] Right **type** (an open event must not say "Members only", and the reverse).
- [ ] Date, weekday, time and venue are correct. The weekday is calculated from the date, so a wrong weekday means a wrong date.
- [ ] The link opens the right Luma page.
- [ ] The title isn't cut off and reads well at phone size (look at `preview.png`).
- [ ] No member names unless the person agreed (website policy: member names are not shown publicly). Speakers are fine.
- [ ] Turkish characters (ı, İ, ş, ğ) look right on Turkish posters.
- [ ] For Club events: is it OK to post publicly at all, or only in the member group?

## Install as a plugin (for other members)

This folder is also a Claude Code plugin, `tbc-posters`, and the repo root has a marketplace file. Members who don't work in this repo can install it:

```
/plugin marketplace add adnanrimedzo/tbc-landing-page
/plugin install tbc-posters@tech-business-club
```

Then, in any project, they type `/tbc-posters:poster` (or just ask "make a poster for our next event"). Claude interviews them and writes the posters to `./posters/out/`.
To try it locally first: `/plugin marketplace add ./` from the repo root.

In claude.ai, the same look is available as the **Tech Business Club** design system and the **TBC Event Posters** canvas. Share both from their pages' Share menu.

## Files

```
social-templates/
  README.md        this guide (for members)
  AGENT.md         instructions for the AI agent
  schema.json      every field, its limits and allowed values
  render.mjs       validates a JSON file and renders all sizes (no install needed)
  .claude-plugin/  plugin manifest; skills/tbc-poster/SKILL.md and commands/poster.md make it a Claude Code plugin
  assets/logo/     the logos the posters use
  check.mjs        quick self-check: node social-templates/check.mjs
  brand.css        colours, type and tier artwork, taken from the live site
  fill.js          puts the data into a layout and shrinks long text to fit
  cutout.swift     removes the background from speaker photos (Apple Vision, macOS)
  layouts/         grid.html, editorial.html, spotlight.html
  examples/        one example per type, with previews
  events/          put real event files here
  out/             rendered posters (safe to delete)
```

Design source: the live site's theme (`wp/tbc/assets/css/v2.css` and `wp/tbc/assets/img/tier-*.jpg`).
If the site's brand changes, update `brand.css` and re-render.
