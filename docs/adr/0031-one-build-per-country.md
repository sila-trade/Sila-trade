# 0031: One build of Sila per GCC country, its reference data as data

Date: 30 December 2026. Status: accepted (audit 228 KAR-19, the owner's decision).

## Context

Kuwait's country is set in one place (`web/src/lib/sila/home.ts`, `HOME`: the country, the time zone, the currency and
its fils, the weekend), but Kuwait's customs rules, posts, agencies and the documents they ask for run through the
rules core, and a file's number carries Kuwait's form (`server/src/core/execute.ts`). Making the code a "country pack",
where one deployment serves Bahrain, Qatar or Saudi Arabia by switching its data, would mean rewriting the rules core
around what differs between countries before any second country is signed.

## Decision

Each GCC country Sila serves gets its own build: its own deployment, database and hosting in that country, with the
rules its own law sets, as Kuwait's build has Kuwait's. The code is not reworked into a country pack now. Every law,
customs procedure and agency differs from one GCC State to the next (the GCC Common Customs Law is applied by each
State's own regulations), so a second country is a fork of the rules that differ, not a setting.

What every build will need from another stays data, with its source and the day it was checked, never code: the tariff,
the posts, the agencies and what each asks for, the laws and their articles, the holidays, the bans and measures in
force (audit 228 job 1). A new country's build replaces that data and `HOME`, and changes the rules where its law does.

## Consequences

- Kuwait's examples, checklist and customs tools stay Kuwaiti in this build; the brand and the product are not
  described as Kuwait-only (CLAUDE.md, Positioning).
- A rule written in code for Kuwait's law names its source, so a second country's build can find what to change.
- Reference data added to code instead of data is a defect to fix where it is found.
