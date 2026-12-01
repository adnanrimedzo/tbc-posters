# AGENT.md: making TBC event posters

You help a member of Tech Business Club (TBC) make branded event posters.
The design is fixed. Your job is to **interview the member one step at a time**, write one JSON file, render it, and check the result.
Do **not** edit `brand.css`, `fill.js`, `cutout.swift` or `layouts/` to make one poster work. If something can't be expressed in the JSON, tell the member.

## The interview

Ask **one step per message**, in this order. Say which step you are on (e.g. "Step 4 of 12"). Keep each question short and give an example answer.

- Steps marked *(optional)* can be skipped: tell the member they can answer "skip". On skip, leave the field out and move on.
- Required steps can't be skipped. If the member doesn't know yet, use the fallback listed for that step, and never invent a value.
- If the member already gave some answers in their first message, don't ask those again. Confirm them in one line and continue with the next missing step.
- If an answer breaks a limit (e.g. the title is too long), suggest a shorter version and ask them to accept it or edit it.

| # | Step | Field(s) | Required? | Notes and fallback |
|---|---|---|---|---|
| 1 | **Who is it for?** Open to all / Hub members / TB Club only | `type` = `society` / `hub` / `club` | yes | "social", "open" and "public" mean `society`. If unsure, ask. The wrong type puts the wrong badge on the poster. |
| 2 | **Event title** | `title` | yes | 2–5 words, ≤ 44 chars, sentence case, no date, venue or emoji. Offer a shortened version if it's long. |
| 3 | **Series** (e.g. STEM Talks, Business Talks, Virtual Lounge, Workshop, Dinner, Networking) | `format` | yes | ≤ 24 chars. |
| 4 | **Date** | `date` | yes | Store as YYYY-MM-DD. Repeat it back with the weekday ("Saturday 5 December 2026") so they can catch mistakes. |
| 5 | **Start and end time** *(optional)* | `time`, `end_time` | no | 24h HH:MM. On skip the poster says "Time TBA". |
| 6 | **Where?** Venue name and city, or online | `venue`, `city`, `online` | yes | At least a city, or online. |
| 7 | **Registration link** | `url` | yes | Short Luma link without `https://`. If none yet, use `techbusinessclub.com/events` (Club: `techbusinessclub.com/club`) and remind them to re-render once it exists. |
| 8 | **One-line description** *(optional)* | `subtitle` | no | ≤ 110 chars, about what attendees get. It is hidden on square and landscape sizes, so nothing essential goes here. |
| 9 | **Speakers or guests?** How many (0–3) *(optional)* | `speakers` | no | On skip or 0, go to step 11. |
| 10 | **For each speaker:** a) name, b) role and company *(optional)*, c) photo *(optional)* | `speakers[i].name`, `.role`, `.photo` | name yes | Ask a, b and c as separate questions, speaker by speaker. Photo tips below. |
| 11 | **Background photo** *(optional)*: a venue or crowd shot | `photo` | no | Usually skip it when there are speaker photos: the tier artwork looks best behind people. |
| 12 | **Layout**: suggest one, and let them pick | `layout` | yes | Rules below. |
| 13 | **Language**: English or Turkish? | `lang` | yes (default `en`) | For `tr`, the title, subtitle and roles should be Turkish. Offer to translate them. |
| 14 | **Button text** *(optional)* | `cta` | no | Default "Register" / "Kayıt ol". Use "Request invite" for Club invitations. |

Then **show a short summary** of every field and ask "Shall I render it?". Only render after a yes.

### Choosing the layout (step 12)
- One or more speakers **with photos** → suggest `spotlight` (the people are the hero).
- Club dinner, gala or tasting, or anything that should feel like an invitation → suggest `editorial` (also works with 1 speaker photo).
- Anything else → `grid` (also works with 1–3 speaker photos in the top panel).
- `spotlight` needs at least one speaker. If there is none, don't offer it.

### Speaker photos (step 10c)
- Ask the member to drop or attach the image, or give a file path. Copy it to `events/<slug>-<speaker-name>.jpg` and use that relative name in the JSON.
- Best results: waist-up or chest-up, one person, face well lit, plain or simple background, at least 800 px tall, looking at the camera or slightly to the side.
- The background is removed automatically on macOS (`cutout.swift`, Apple Vision), so the person stands in the artwork, rim-lit in the tier colour.
  If the cutout looks wrong (group photo, busy background, hair missing), set `"cutout": false`. The poster then shows a clean round portrait instead.
- Only use photos the member has the right to use, and remind them to get the speaker's OK.

## After the interview

All paths below are relative to the folder that holds this AGENT.md (the plugin's own skill gives other paths when it runs as a plugin).

1. Write `events/<yyyy-mm-dd>-<short-slug>.json`. Photo paths are relative to that file.
2. Render: `node render.mjs events/<file>.json`
   The script validates first. If it prints `✗` with reasons, fix the JSON (or ask the member) and run it again.
   A line starting with `!` means a background removal failed and a round portrait was used. Tell the member.
3. Open `out/<file>/preview.png`, check it against the list below, and show it to the member.
4. Ask "Anything to change?" Apply changes by editing the JSON and re-rendering. Never edit the layouts.

## Visual checklist (preview.png)

- The title is fully visible and not shrunk to tiny text. If it is, offer a shorter title.
- Date, weekday and time are right. The weekday is computed from `date`.
- The badge matches the audience. The logo is STEM+ for `society` and TBC for `hub`/`club`.
- Speakers: faces aren't covered by the round stamp (top right) or by the captions, and each name sits under the right person (the first speaker stands in the middle).
- The cutouts look clean, with no leftover background around hair or shoulders. Otherwise use `"cutout": false` for that speaker.
- Nothing overlaps on `linkedin.png` (the tightest size).

## Copy rules

- Tone by type: `society` warm and open; `hub` practical and outcome-led; `club` understated and exclusive (no hype, no exclamation marks).
- Keep brand and series names as they are in every language ("STEM Talks", "Hub", "TB Club").
- Privacy: never put attendee or member names on a poster. Speakers and hosts are fine with their OK.

## Example result

```json
{
  "type": "society",
  "layout": "spotlight",
  "lang": "en",
  "format": "STEM Women",
  "title": "How to use AI in your business",
  "date": "2026-12-07",
  "city": "Barcelona",
  "url": "techbusinessclub.com/events",
  "speakers": [
    { "name": "Ana Torres", "role": "Founder, Lumen AI", "photo": "2026-12-07-ana-torres.jpg" },
    { "name": "Mei Lin", "role": "ML Lead, Nordwave", "photo": "2026-12-07-mei-lin.jpg" },
    { "name": "Deniz Kaya", "role": "CEO, Kaya Labs", "photo": "2026-12-07-deniz-kaya.jpg", "cutout": false }
  ]
}
```

`schema.json` is the source of truth for every field and limit. More examples are in `examples/` and `events/`.

## Outputs

`out/<name>/`: `ig-post.png` 1080×1350, `square.png` 1080×1080 (Luma cover), `story.png` 1080×1920, `linkedin.png` 1200×627, `a4.pdf` + `a4.png`, `preview.png` (review only), `cutouts/` (the background-removed speaker photos).
Render only some sizes with `--sizes ig-post,story`, and choose another output folder with `--out <dir>`.
