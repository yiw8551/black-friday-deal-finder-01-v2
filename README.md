[![Black Friday Deal Finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/yiw8551/black-friday-deal-finder-01-v2/rank.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/yiw8551/black-friday-deal-finder-01-v2/reward.svg)](https://make.fun/c/black-friday-deal-finder-01)

# Bargain Beacon — Black Friday Deal Finder

A real Black Friday 2026 deal finder: **79 verified deals across 10 stores**
(Amazon, Best Buy, Walmart, Target, Costco, Sam's Club, Nintendo, PlayStation,
Dyson, Ulta), every price read on **Nov 28, 2026** from the store or from a
deals roundup that names the store. Each card shows the product, store, sale
price, usual price, discount, a price-history bar (list / today / 90-day low),
an honest verdict (NEW LOW / STRONG / GOOD / ROUTINE / INFLATED), its source
and check time, and a link to the product at its store.

## What it does

- **Search & filters** — text search, category, store, minimum discount, and
  sorting by biggest dollar saving, biggest %, lowest price, or name.
- **Cards / List toggle** — same deals as cards or as compact rows; the view
  is shareable through the URL (`?view=list`).
- **Top picks** — the three biggest real savings of the day.
- **Cross-store compare** — 6 products priced at 2–4 stores each, lowest price
  highlighted (AirPods Pro 3: $149 at Amazon/Walmart vs $149.99 elsewhere).
- **Traps audit** — 6 flagged traps: padded list prices (Echo Dot), inflated
  MSRP (Hisense 98" TV), routine sales dressed as deals (Apple TV 4K, MacBook
  Neo), a stale price, and false-urgency countdowns.
- **Shortlist & budget calculator** — save deals (kept in localStorage), see
  the shortlist total and savings, and check it against a budget; the page also
  counts how many deals cost that budget or less.
- **Coupons that stack** — 7 verified codes (Paula's Choice CYBER26, Shark
  Beauty SPARKLE, NARS CYBER, Amika SALE30, and more).

## How prices were checked

Every deal was verified on Nov 28, 2026 against the store or a deals source
naming the store (The Shortcut, Benzinga/TradingView, TechResearchOnline,
9to5Toys, Slickdeals, DealNews, Best Buy's Black Friday ad, Costco's Holiday
Savings flyer, Koupon.ai, ClarkDeals, NerdSnack, HomeStuffReviews, Miami
Herald, BuzzFeed, ViveLaVersion, The Beauty Look Book). Where a 90-day low
could not be tracked from a source, the card says so instead of inventing one.
Best Buy doorbuster prices end Nov 28.

## Run it

```sh
# serve app/ (any static server; app/ is the root)
python3 -m http.server 8080 --directory app
# open http://localhost:8080
```

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/`
to the output directory and writes `dossier.json` with the vendored
`vendor/makefun-frontend.ts` library. The site is plain static files — no
build step, no network requests, no framework.
