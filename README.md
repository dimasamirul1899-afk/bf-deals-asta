# Beacon — Black Friday Deal Finder

[![make.fun bounty](https://img.shields.io/badge/make.fun-bounty-7c3aed)](https://make.fun/bounty/black-friday-deal-finder-01)
[![license: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

A dense, shopper-first Black Friday deal finder. 74 deals at five stores
(Amazon, Best Buy, Dell, Target, Walmart), each price read at the store or
in the source named on the deal on 28 November 2026, with an honest verdict:
**New low**, **Strong price**, **Routine sale**, or **Inflated** (the old
price was padded).

## What it does

- Search, and filters by category, store, minimum discount and verdict.
- Sort by biggest discount, biggest saving, lowest price or name A–Z.
- A page per deal with the evidence for its verdict and, where the same
  product is on sale at more than one store, a side-by-side comparison.
- A phone layout (390 px wide) that keeps the whole grid usable.

## Run it

```sh
node serve.ts        # serves app/ on http://localhost:8080
```

Open `http://localhost:8080`. Plain static files, ES modules and CSS, no
build step, nothing loads over the network.

## How the deals were checked

Every deal records the store, the sale price, the usual price, the store
link, the time it was checked and the source the price was read in.
Prices were verified on 28 November 2026 against the stores and the
deal roundups that name them. A deal whose price no store page or cited
source supports was left out.

## Layout

- `app/data.js` — the 74 deals.
- `app/filters.js` — filtering, sorting and derived numbers.
- `app/views.js` — the list page, the deal page and the toolbar.
- `app/main.js` — hash routing and wiring.
- `app/style.css`, `app/index.html` — look and shell.
- `main.ts` — copies `app/` and `screenshots/` to the output directory
  and writes `dossier.json` with the vendored make.fun library.
- `screenshots/` — real renders of the running site.
