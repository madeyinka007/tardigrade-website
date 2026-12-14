# Data Model: Simpler, Consistent Home Hero Slider

**Feature**: `003-hero-slider-refresh` | **Date**: 2026-12-14 | **Plan**: [plan.md](plan.md)

No table or migration changes. One JSON shape inside an existing column changes.

## home_settings.hero_slides (jsonb, existing; 001 data-model.md)

Still exactly 3 items (existing DB CHECK). Each item:

| Field | Type | Rules (new or changed in **bold**) |
|---|---|---|
| eyebrow | string | **R**, **1–3 words** (was optional, no limit) |
| headline | string | R, **1–6 words** |
| copy | string | R, **1–15 words, a single sentence** (no sentence-ending punctuation before the last character) |
| mediaKey | string | optional (unchanged); required at launch by `content:validate --strict` |
| primaryCta | { label, href } | R (unchanged); href starts with `/` |
| secondaryCta | { label, href } | **optional; not used by the slider** (removed from content) |

Words are counted as whitespace-separated tokens after trimming.

## Approved content (content/home.yaml)

| # | eyebrow | headline | copy | primaryCta |
|---|---|---|---|---|
| 1 | HVAC | Comfortable Spaces, Reliable HVAC | We design, install and maintain HVAC for offices, hotels and industry. | Explore HVAC Solutions → `/services/hvac-solutions` |
| 2 | Electrical | Power Systems You Can Rely On | Electrical installations, power distribution, generators, UPS and solar inverters. | Explore Electrical Solutions → `/services/electrical-engineering` |
| 3 | Engineering | Engineering Support, End to End | Consultation, installation, repairs and maintenance from one experienced team. | Discover Our Services → `/services` |
