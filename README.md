# Helfy · bilingual assistant interface

**First contribution** · [Try a mobile test](https://github.com/yelgoo/Helfy/issues/1) · [Example contribution](https://github.com/yelgoo/Helfy/pull/5) · [Setup & tests](CONTRIBUTING.md) · [Open tasks](https://github.com/yelgoo/Helfy/contribute)

[Try the shopping list](https://yelgoo.github.io/Helfy/list.html) · [Einkaufsliste testen](https://yelgoo.github.io/Helfy/de/list.html) · [Browse all examples](https://yelgoo.github.io/Helfy/)

Paste a comma-separated grocery list, add more items and check them off. Duplicates are ignored. Remove one item without clearing the rest, or add it back later. The list stays in the current page and disappears on reload.

## From notes to calendar
[Try the planner](https://yelgoo.github.io/Helfy/plan.html) · [Tagesplan testen](https://yelgoo.github.io/Helfy/de/plan.html)

Choose **Try example**, check off one appointment and export the rest to a calendar file.
Or enter one task per line, e.g. `Tomorrow 18:00 Yoga`. The planner understands English and German
date prefixes, ISO dates and 24-hour times. No account or API. Reloading clears all tasks.
The calendar file includes only open tasks with a time. Use the text export to keep the full list, including completed and untimed tasks. Review private calendar files before sharing.
[Report a confusing step using fictional examples only](https://github.com/yelgoo/Helfy/issues/1).

## Helfy videos

[YouTube · @Helfybot](https://www.youtube.com/@Helfybot) · [Instagram · @gethelfy](https://www.instagram.com/gethelfy/) · [TikTok · @helfybot](https://www.tiktok.com/@helfybot) · [Facebook · Helfy Bot](https://www.facebook.com/profile.php?id=61597122251155)

## What the demo includes

Explore reminders, shared shopping lists and calendar prompts in English and German. Click a suggested message to preview the wording locally. No account, external fonts, tracking scripts or bot connection are required.

This repository contains the standalone front end adapted from the Helfy website. It includes 24 pages and local examples. It does not include the bot backend, calendar integrations, production contact details or deployment configuration. No reminders are scheduled. Product descriptions illustrate the connected service.

## Run locally

From the repository root with Python 3 installed, run

    python -m http.server 8000 --bind 127.0.0.1

Open the root path in your browser on localhost port 8000. Select DE for German. Use the arrow in a preview to return to the page.

## Test and contribute

With Playwright and Chromium installed, run `python browser_test.py` to check the planner and calendar export. Run `python test.py` to check navigation, sample targets and local links. For a first contribution, compare a pair of German and English examples. Open an issue describing the page and a clearer fictional prompt, or send a small pull request. Never paste actual chat histories or contact information.

This demo omits live legal and contact pages. Supply your own notices and review all product claims before deploying a connected service.

## License

MIT. See [LICENSE](LICENSE).
