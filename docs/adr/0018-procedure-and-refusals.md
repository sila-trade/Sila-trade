# 0018 · The procedure is one model in the rules core, and a step taken out of turn is refused with its reason

**Context.** The order of an import's steps was spread across the rules core, the screens and the guide: a check here,
a hidden button there, a sentence in the next step. Where they disagreed, the scenario scripts arranged the steps to
suit whichever rule held, instead of failing. One rule was wrong outright: PAFN's food release and PAI's certificate of
conformity were treated as documents the declaration waits for, while MicroClear sends a declaration to the agencies
only once the broker files it (research/20), and the agencies decide on the goods after that. Commands taken out of
turn were dropped without a word, so nothing showed that the order had been broken.

**Decision.**
- **One procedure.** `web/src/lib/sila/procedure.ts` holds what each step waits for, as a list of blockers, each with a
  code and its reason in English and Arabic: submitting a document, preparing, approving and filing the declaration,
  customs' check and release, an agency's outcome, and each port step (the charges, the originals, the delivery order,
  collection, the container's return). The actions, the server and every screen ask it; nothing else decides the order.
- **Refused, not ignored.** An action whose step isn't due throws `Refused` (`refuse.ts`) with the first blocker. The
  browser shows the reason and sends nothing; the server answers 409 `{error: "refused", refused: <code>, reason}`,
  logs the command as refused, and a replay of it is refused the same way. A command that finds its change already made
  (a link opened twice) changes nothing and is not refused; replies from other systems (eBL platforms, screening, the
  registers) stay quiet.
- **The agencies decide after the declaration.** An item whose release belongs to an agency (`RELEASED_BY` in
  `engine.ts`: PAFN's food release, PAI's certificate of conformity) is applied for before the declaration, with what it
  is made from (PAI's with the inspection report), and is due before release, not before the declaration. The agency
  records its outcome only once the declaration is filed and the goods are here; a re-test is not final; a release
  fills the item with the agency's reference, which the broker who filed and customs see without waiting for the
  importer (ADR 0014); re-export or destruction blocks customs' release; an agreed warehouse request (temporary
  release) lets customs release the goods into that warehouse, where the agency still decides on them. Otherwise
  customs' release waits for each agency's.
- **The port in its order.** The charges are paid on the arrival notice; the originals reach the importer (from the
  bank, once paid, under a collection or credit) before one is handed in; the delivery order waits for the charges and
  the bill (handed in, surrendered or released by telex); the goods are collected after customs' release with the
  delivery order; the container goes back after collection, on files with one.
- **Nothing is inferred from a blank.** A bill of lading states its containers or says it is part of a shared one
  (`BlForm.shared`); an empty list is not taken to mean either.
- **Tests prove the order.** `server/test/procedure.test.ts` walks a food import through the server as the product
  runs it, trying each step before its time first and checking the refusal, its code and its log entry. The scenario
  and the end-to-end scripts follow the order users would and check the refusals on the screens; a script that has to
  rearrange steps to pass is a defect in the product, not in the script. Tests and seed data reach a state through the
  actions, never by writing it: a case the screens can't reach is tested on the server through the real command.
- **Every record is held to it.** `outOfOrder(state)` names each fact recorded before what it waits for, by the times
  on the record. The demo seed and the fixtures must give none (server tests); `npm run check-order` checks a database,
  and runs on the record the live suite leaves and at the end of the A–Z.

**Costs.** Commands that used to slip through now fail loudly, so integrations and scripts must follow the order. A
procedure change is a change to `procedure.ts` and its tests, reviewed like any rule.
