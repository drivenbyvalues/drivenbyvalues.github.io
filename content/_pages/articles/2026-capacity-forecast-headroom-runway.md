---
layout: article
title: Forecast, Headroom, Runway — A Product Manager's Guide to Capacity Planning for Platform Services
permalink: /articles/2026-capacity-forecast-headroom-runway/
year: 2026
feature_area: Platform Product Craft · Capacity Planning
summary: Most capacity conversations collapse into one question, "are we going to run out?", and are answered with a spreadsheet nobody trusts. Three numbers make the conversation honest — forecast, headroom and runway — plus the calibration loop that keeps them believable.
---

# Forecast, Headroom, Runway

*Platform area: Platform product craft · Capacity planning · Status: perspective*

> A note on scope: this is a general method, drawn from public capacity-planning practice (the Google SRE books, queueing theory basics, classic time-series forecasting) and years of running shared datastore and big-data platforms. It describes no employer's systems or data.

## Why Capacity Is a Product Problem

At Hulu I watched datastores get ready for the Super Bowl and for season finales; at Visa I owned big-data platforms where a single quarter's growth could fill a cluster. In both places, capacity incidents almost never came from bad hardware. They came from a forecast nobody owned, a safety margin nobody wrote down, or a lead time nobody counted.

That makes capacity a product problem, not only an operations one. The "customers" are service teams who need to know whether they can launch; finance, who needs to know what to buy and when; and leadership, who needs to know where the risk is. A good capacity tool gives all three the same small set of numbers, with the same definitions.

## Number 1 — The Forecast

A forecast answers: *how much of a resource will this service need, and when?*

- **Start from the driver, not the resource.** CPU or storage is the symptom; requests, active users, jobs or rows written are the cause. Forecast the driver, then convert it to resources with a measured ratio (cores per thousand requests, gigabytes per million rows). The conversion is where efficiency work shows up, so keep it separate.
- **Separate trend, seasonality and events.** Organic growth, the weekly and yearly cycle, and one-off spikes (launches, sporting events, end-of-quarter batch runs) behave differently. Mixing them makes every forecast wrong in a different way.
- **Plan for peaks, not averages.** Capacity fails at the busiest five minutes, not the average day. Forecast a high percentile of demand — and say which one.
- **Give a range, not a point.** A forecast with a confidence band invites the right conversation ("how much risk do we accept?") instead of a false one ("is this number right?").

Simple methods usually win. Linear or exponential trend with seasonal factors, refreshed often and checked honestly, beats an elaborate model nobody can explain to finance.

## Number 2 — Headroom

Headroom answers: *how much room is left before this service is in trouble?*

```
usable capacity = installed capacity × target utilization
                  − redundancy reserve (e.g. losing one zone or one node)
headroom        = usable capacity − forecast peak demand
```

Two choices hide inside that formula, and both are product decisions worth writing down:

- **Target utilization.** Running hot saves money but leaves no room for bursts, and latency climbs steeply as utilization approaches saturation (basic queueing behavior). Different tiers deserve different targets: a critical, latency-sensitive service may cap well below a batch system that can simply queue work.
- **Redundancy reserve.** If a service must survive losing a zone, the capacity in that zone isn't really available. Headroom that ignores failure is optimism, not headroom.

Headroom is best shown as a percentage *and* in real units ("18%, or about 40 more nodes' worth of peak traffic"), because the first is easy to compare across services and the second is what someone actually orders.

## Number 3 — Runway

Runway answers the question everyone actually asks: *when do we run out?*

```
runway = time until forecast peak demand crosses usable capacity
action date = runway end − lead time − safety buffer
```

Runway turns a capacity chart into a calendar, and the **action date** turns it into a task. Lead time is the part teams most often forget: procurement, quota approvals, data rebalancing and migration windows can take weeks or months. A service with six months of runway and a five-month lead time doesn't have six months — it has one.

This is the number to put in front of leadership. "Three services have action dates this quarter" is a decision; a wall of utilization graphs is not.

## Keeping the Numbers Honest — Calibration

Forecasts drift. Traffic patterns change, efficiency work lands, a product launches early. A capacity tool earns trust only if it keeps checking itself:

- **Backtest.** Regularly compare past forecasts with what actually happened, and publish the error. A model that is right within ten percent most months is useful; a model whose error nobody measures is decoration.
- **Attribute the change.** When usage jumps, say why: organic growth, a new customer workload, a regression, a migration. Attribution separates "buy more" from "fix the bug".
- **Alert on the forecast, not only the current state.** "Headroom will fall below target in nine weeks" is far more useful than a page when utilization hits 90% tonight.
- **Close the loop with owners.** Each service needs a named owner who confirms or corrects the driver forecast each cycle. The model proposes; people who know the roadmap dispose.

## Sizing and Cost — Where It Meets the Budget

Once forecast and headroom are trusted, two more questions become easy to answer:

- **Sizing:** for a new service or migration, which instance size or plan meets the forecast peak with the target headroom? A short menu of standard sizes beats bespoke requests, because it simplifies procurement and comparisons alike.
- **Cost:** what does the forecast cost per month, and how does it change if we move the utilization target, the redundancy model or the region? Making those trade-offs explicit is how capacity planning stops being a purchasing exercise and becomes a product conversation.

## What I'd Put in a Capacity Tool's First Release

1. A driver-based forecast per service with a confidence band, refreshed automatically.
2. Headroom and runway for each service, with the utilization target and redundancy model shown next to them.
3. An action-date list sorted by urgency, with owners.
4. A forecast-error panel, so everyone can see how much to trust the numbers.
5. A sizing and cost view for "what if" questions.

Everything else — fancier models, automatic ordering, cross-region optimization — can wait until those five are trusted. Trust is the product. Without it, teams go back to their own spreadsheets, and the platform loses the one view it most needs.
