# Licensing Decision Brief

**Status:** Pending maintainer selection. **No `LICENSE` file has been added to the repository.**

Nikang is intended to be a **fully open-source, community-driven marketplace** with **privately operated production infrastructure**. Choosing the right license balances contributor trust, reuse freedom, and protection against closed-source commercial forks.

## Option Comparison

| Factor | MIT | Apache-2.0 | AGPL-3.0 |
| --- | --- | --- | --- |
| **Type** | Permissive | Permissive | Strong network copyleft |
| **Commercial forks / closed SaaS** | Allowed without sharing changes | Allowed without sharing changes | Must release modified source code if offered over a network |
| **Patent grant** | Implicit only | Explicit patent license & retaliation clause | Explicit patent license & retaliation clause |
| **Attribution & notice** | Simple copyright + license notice | Must preserve `NOTICE` and state significant changes | Must share source, notices, and same license |
| **Contribution friction** | Very low | Low | Moderate to high (some organizations restrict AGPL contributions) |
| **Fit with private prod hosting** | Clean — operator can run closed infra/configs separately | Clean — operator can run closed infra/configs separately | Clean for operator **if** Nikang maintainer holds copyright or releases all deployed app modifications; any proprietary patches to the app itself must be shared |
| **Ecosystem alignment** | Next.js, React, Tailwind, Motion, Vitest | Spring Boot, WSO2 Identity Server, Java ecosystem | Common for mission-driven self-hosted apps resisting closed SaaS clones |

## Dependency Compatibility Notes

- **Current frontend dependencies (`frontend/package.json`):** Next.js (MIT), React / React DOM (MIT), Tailwind CSS (MIT), `@tailwindcss/forms` (MIT), `clsx` (MIT), `tailwind-merge` (MIT), `motion` (MIT), `rough-notation` (MIT), TypeScript (Apache-2.0), Vitest (MIT), ESLint (MIT). All are compatible with **MIT**, **Apache-2.0**, and **AGPL-3.0**.
- **Planned backend & infrastructure:** Java 21 / OpenJDK (GPLv2+CE), Spring Boot / Spring Modulith / Spring Security (Apache-2.0), PostgreSQL (PostgreSQL License), PostGIS (GPL-2.0+ — linked as database server, not embedded into app code), Flyway Community (Apache-2.0), self-hosted WSO2 Identity Server (Apache-2.0). Compatible with **Apache-2.0** and **AGPL-3.0**; if selecting **MIT**, note that Apache-2.0 components retain their own licenses.

## Assets, Branding & Trademarks (Separate from Code)

A software license covers source code — **it does not automatically grant permission to redistribute third-party photos or use the Nikang brand name as an endorsement**:

- **Nikang icons & wordmark** (`frontend/public/icons/*`, `favicon.ico`, `icon.png`, `apple-icon.png`): Maintainer should clarify whether brand marks are reserved (e.g., trademark policy) even when code is open-source.
- **Fonts:** `Radio Canada Big`, `Plus Jakarta Sans`, `Spline Sans Mono` (Google Fonts, SIL OFL-1.1) and `Material Symbols Outlined` (Apache-2.0).
- **Sample images** (`frontend/public/images/*`): Confirm redistribution rights for `books.png`, generated hero photos, and Stitch-synced `item_*.jpg` images before publishing under any open-source license, or replace with clearly licensed CC0/original photos.

## Maintainer Recommendation Summary

- Choose **Apache-2.0** if you want the broadest enterprise/student contributor adoption, strong patent protection, and clean alignment with Spring Boot and WSO2 Identity Server.
- Choose **AGPL-3.0** if protecting the zero-cost community mission from closed-source commercial forks matters more than maximum adoption.
- Choose **MIT** only if you prefer absolute minimal legal text over an explicit patent grant.

*Note: This document is engineering guidance, not legal advice.*
