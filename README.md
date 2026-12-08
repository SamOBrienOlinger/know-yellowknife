# Know Yellowknife

An educational website about Yellowknife’s peoples, histories, languages and civic life, designed to support learning and belonging.

**HTML · CSS · JavaScript**

[Visit the website](https://know-yellowknife.socialfabricsoftware.com/) · [Getting started](#getting-started) · [Data model](#entity-relationship-diagrams) · [Repository guide](#repository-guide) · [Checks](#checks-and-review) · [Credits](#credits-and-reuse)

<img src="assets/images/hero-yellowknife-graphic-novel.webp" alt="Graphic novel illustration of Yellowknife and its surrounding lakes and autumn forest" width="880">

## What you can explore

- Source-linked learning cards and a replayable ten-question quiz.
- Answer explanations and an optional device-local best score, saved only with permission.
- Translation controls and accessibility information.
- About, contact and privacy pages.

## Using the project

1. Browse the Learn page and follow the sources attached to each topic.
2. Answer ten questions in the Quiz and read the explanations.
3. Replay to explore a different selection and compare your best score if you allow local storage.

> **Project notes:** Content is independently compiled and has not undergone formal community review. The contact form validates locally without transmitting messages. Consult the cited Indigenous-led and official sources for their own accounts.

## Entity relationship diagrams

The static learning site defines its learning cards and quiz questions in JavaScript. It can keep a best quiz score on the device with consent.

### Learning content

Each learning section contains cards. Each card uses a key to look up its source in the shared directory. [Learning content and sources](assets/data/content.js)

[![Learning sections contain cards, and every card cites one entry in the shared source directory.](docs/diagrams/yellowknife-learning-content-and-sources.svg)](docs/diagrams/yellowknife-learning-content-and-sources.svg)

### Quiz

A run samples ten approved questions without repeats. Each question has a source URL and a correct option identified by its index. [Question bank](assets/data/questions.js) · [Quiz engine](assets/js/quiz-engine.js) · [Browser storage](assets/js/quiz.js)

[![Each quiz run samples questions from the bank. Every question offers answer options and records the correct option index.](docs/diagrams/yellowknife-quiz-data.svg)](docs/diagrams/yellowknife-quiz-data.svg)

## Getting started

Requires Git, a browser and a local HTTP server. Python 3 provides one without installing application packages.

```bash
git clone https://github.com/SamOBrienOlinger/know-yellowknife.git
cd know-yellowknife
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost:8000](http://localhost:8000). Serve the repository over HTTP so module imports, relative assets and page links resolve correctly.

Alternatively, use Node.js `>=20` and npm: run `npm run dev` from the repository root and open [localhost:4173](http://localhost:4173). The server uses Node's built-in modules; `npm install` is not required.

## Repository guide

| Path | Purpose |
| --- | --- |
| [index.html](index.html) | Primary browser entry point |
| [assets/](assets/) | Project styles, scripts, data and imagery |
| [tests/](tests/) | Automated test source |
| [package.json](package.json) | Package dependencies and available commands |

## Checks and review

Use Node.js `>=20` and npm for the command below. The tests use Node's built-in test runner; no dependency installation is needed.

| Command | Purpose |
| --- | --- |
| `npm test` | Run the existing test suite |

For a manual review, follow the main user journey, check keyboard navigation and narrow-screen layouts, and inspect the browser console for missing assets or failed requests.

Supporting notes: [TESTING.md](TESTING.md) · [ally-index/QUIZ-TESTING.md](ally-index/QUIZ-TESTING.md) · [ally-index/TESTING.md](ally-index/TESTING.md).

Generate fresh results from the revision you are working on; historical test reports describe earlier runs.

## Deployment

GitHub Pages publishes from the root of `sam-dev-1.0`; its custom domain is `know-yellowknife.socialfabricsoftware.com`, with HTTPS enforced. Develop and review on `main`. Use the guarded Release tested main to Pages workflow after the exact main revision passes static, browser and Pages-source checks. It only permits a fast-forward of the publishing branch, preserving its history.

## Useful resources

- [Exploring Yellowknife — Destination Canada](https://travel.destinationcanada.com/en-us/things-to-do/exploring-yellowknife): an introduction to the city’s culture, museums, food, outdoor activities and seasonal experiences.

## Further reading

- [Documentation for ally-index](ally-index/README.md)

## Credits and reuse

### Hero image inspiration

The landing-page graphic novel artwork (`assets/images/hero-yellowknife-graphic-novel.webp`) is inspired by **Paul Zizka’s photograph of Yellowknife**, featured in [Destination Canada’s “Exploring Yellowknife”](https://travel.destinationcanada.com/en-us/things-to-do/exploring-yellowknife), which credits him as the photographer. [View the original photograph](https://admin.destinationcanada.com/sites/default/files/images/article/paul_zizka_yellowknife_aerial_september_2010.jpg).

The supplied photograph was reinterpreted using OpenAI’s built-in image generation tool, with inked outlines, illustrated colours and no overlaid text. Paul Zizka is credited for the photographic inspiration; the graphic novel adaptation is AI-generated. This credit does not imply endorsement or change the original photograph’s rights.

[Image-generation prompt](assets/images/hero-yellowknife-graphic-novel.prompt.txt)

Developed by Sam O'Brien-Olinger. The learning approach evolved from AllyIndex, created for the Code Institute July 2024 hackathon; the [preserved AllyIndex documentation](ally-index/README.md) records its team, content and media acknowledgements.

Learning content prioritises Indigenous organisations' own accounts, including the Yellowknives Dene First Nation and North Slave Métis Alliance. Civic and environmental context draws on the City of Yellowknife and Government of the Northwest Territories. Exact publisher links are maintained in the [source register](assets/data/content.js) and beside the learning entries and quiz explanations.

Design decisions, original feature notes, historical testing evidence and detailed acknowledgements remain available in the preserved project record:

- [README.md · original project record](https://github.com/SamOBrienOlinger/know-yellowknife/blob/16d19015b5aaa51fec98ad67e302ca7fb47fe772/README.md)
- [ally-index/README.md · original project record](https://github.com/SamOBrienOlinger/know-yellowknife/blob/16d19015b5aaa51fec98ad67e302ca7fb47fe772/ally-index/README.md)

Learning resources and starter material: [Code Institute](https://codeinstitute.net/).

Reuse terms are recorded in [LICENSE](LICENSE). Third-party assets and dependencies retain their own terms.

## Support

Repository maintained in [Sam O’Brien-Olinger’s GitHub account](https://github.com/SamOBrienOlinger). For a problem or suggested improvement, [open an issue](https://github.com/SamOBrienOlinger/know-yellowknife/issues) with the affected page or command, steps to reproduce, and expected behaviour.

[Back to top](#know-yellowknife)

### Custom-domain cutover

The canonical site is `https://know-yellowknife.socialfabricsoftware.com/`. Keep the existing Cloudflare CNAME to `samobrienolinger.github.io` DNS only (Auto TTL), and retain the current Pages source and Enforce HTTPS. Verify the actual published routes after each release. No project `www` record is required. The former GitHub Pages project path should redirect to this secure hostname.
