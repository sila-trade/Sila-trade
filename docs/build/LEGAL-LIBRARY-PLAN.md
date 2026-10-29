# Legal library: plan for the owner (29 October)

The owner's idea: one record of the trade law in force, organised and readable on the platform, for brokers, customs,
Sila's admin and possibly importers. Typeset text from the published instruments, not scans, kept current, and the
same record Sila's own rules read from.

## What Sila already has

- **The corpus** (ADR 0025): 43 instruments held article by article in `web/public/law/` (Kuwait's laws and decrees,
  the GCC laws in force in Kuwait, the agencies' regulations), verbatim, with where and when each was read.
- **The registry** (`law.ts`): the bodies, every instrument a rule cites, and how a rule cites an article. A test fails
  when a rule cites something the corpus doesn't hold.
- **A reader for one article** (`LawView`), opened from a rule's citation.
- **The regulation watcher**: it reads each source for changes and sends a change to Sila's reviewer.

## What is added

- **Customs' circulars and instructions.** The 264 dated since January 2022 (129 read; 135 in the zip), then the older
  ones that are still in force. Each has its number, date, issuer and subject, its text proofread against the published
  page, and the published PDF with its fingerprint.
- **Status on every instrument**, read from the instruments themselves: in force; amended by; replaced by; ended on (a
  measure for a fixed term, such as rebar's 10% to 30 May 2025); or postponed (nicotine's 100%, 101/2022). Each status
  links to the instrument that set it.
- **Where Sila applies it**: the rules and tariff lines that rest on the instrument. A circular that changes a rate or
  imposes a ban shows the lines it touches.
- **The library screen**, for every party that has it:
  - search in Arabic and English;
  - filters: subject (documents and the declaration; duty, exemptions and anti-dumping; bans and lifts by origin; the
    agencies' controls; brokers and procedures; free zones), issuer, year, and in force or not;
  - "Changed recently", at the top.
  An instrument's page leads with its status and what it changes, then the text, then the published PDF.
- **Upkeep in one place.** Sila's admin uploads a new circular's PDF. Sila reads it into text, and the reviewer
  proofreads it, sets its status and links, and publishes. The rules that rest on it are reviewed in the same step.
  Customs' site answers only from inside Kuwait, so automatic watching waits for Kuwait hosting.

## Within the principles

- **Nothing summarised as if it were the law.** The text is the publisher's. Sila's own words are limited to the
  subject, the status and the links, each traceable to the instrument that set it.
- **Arabic is the authentic text.** English shows only where an official or aligned translation exists. Any title Sila
  translates is marked as Sila's translation.
- **AI only reads the uploaded PDF into text.** A person proofreads it before it is published, the same as any upload.

## Decisions for the owner

1. **Who sees it.** Recommended: every signed-in party (importers, exporters, forwarders, brokers, customs, banks).
   The law is public, and importers ask the same questions brokers answer. A public page could come later.
2. **English.** Recommended: Arabic text with English titles, marked as Sila's translation. Translating whole texts
   would be Sila's own words standing in for the law.
3. **First release.** Recommended:
   - the circulars since 2022 that touch an import (about 150 of the 264);
   - the 43 instruments Sila holds;
   - the tariff lines' links.
   Older circulars and exports come later.

## What it takes

- The zip, for the 135 circulars not in the folder.
- About three days' work:
  - data and status links for the circulars;
  - proofreading the text (the bulk);
  - the screens;
  - the admin's upload and review.
- It ships in the daily release like any batch.
