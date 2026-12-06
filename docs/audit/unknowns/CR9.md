# To verify: CR9 (core code review: regulation, law registry, parties)

Suspicions not proved, each with what would settle it.

1. Exhaust systems (`requirements.ts:376`, `exhausts`, all of 8708.92): MOCI Resolution 76/2022 Art. 1 bars "modified
   sports exhaust systems". The condition shows on every silencer line, tractors' and buses' included. By design
   (`lawBars` shows conditions the file can't settle), but 8708.92.10.00.06 ("exhaust sound amplifiers ... operated by
   a silencer control") is the line the decree names. Settle with the owner: narrow to the car lines (87.03) or keep.
2. Tobacco seed's heading: whether the trade classes tobacco seed for sowing in 1209.99 or 1207.99 (HS Explanatory
   Notes to 12.07 and 12.09). Needed for CR9-004's fix.
3. Carrier codes with a digit (`parties.ts:166`): an airline's IATA code (Jazeera Airways J9, Air Arabia G9, UPS 5X)
   is refused. Only SMDG and SCAC are modelled; whether an airline registers as a carrier on Sila (mode-agnostic
   principle) is a product question.
4. BIC prefix: ISO 9362:2014 allows the first four characters (the party prefix) to be letters or digits; `validBic`
   takes letters only. No live BIC with a digit there was found from here.
5. UK company numbers (`diligence.ts:181`): Companies House prefixes such as "R0" (old Northern Ireland companies)
   don't fit `[A-Z]{2}\d{6}`. Settle against Companies House's prefix list.
6. Dangerous goods declaration (`library.ts:363`, `FOR_GOODS.DGD` chemicals only): lithium batteries with electronics
   (IMDG Code 3.3 SP 188, UN3480/3481) need one; a "radio" or "regulated" file isn't offered it. Settle with the
   IMDG/IATA DGR texts.
7. `kybStatus` (`kyb.ts:126-135`): once `kyb.since` is set it reads "verified" whatever `o.verified` says later.
   No path that unverifies a company with `kyb.since` was found; a probe on a revoked verification would settle it.
8. GAFTA membership (`catalog.ts:385`): Syria counted as a GAFTA state; whether its preferences apply in Kuwait today
   is a customs question (BROKER-QUESTIONS).
9. Kuwait's banks (`banks.ts`): the list against CBK's current chart of the banking sector was not checked here.
10. `namedAs` and `sheet-props.ts` match a company by name inclusion or exact plain name; a shorter company name inside
    a longer one could pass the sheet check. Not provoked.
11. Not reviewed (out of time): `parties.ts` 167-339 (title rules), `catalog.ts` 182-254 and 603-736,
    `law.ts` 215-440 line by line (checked by script only), `diligence.ts` 1-81 and 236-450, `review.ts` 150-254,
    `text-props.ts` 140-389, `terms.ts`, `went-ahead.ts`, and the other logic files still marked "no" in
    F2-code-core-3 (`msg.ts`, `page.ts`, `wizard-page.ts`, `set-page.ts`, `request-message.ts`, `mail.ts`,
    `desk-groups.ts`, `bidi.ts`, `me.ts`, `monitoring.ts`, `titles.ts`, `tariff-core.ts`, `hs-chapters.ts`,
    `countries.ts`, the `*-page.ts` and `*-card.ts` files listed "no").
