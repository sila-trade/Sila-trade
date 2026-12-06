# Unknowns SCN: what the scenario runs couldn't settle from here (6 December 2026)

Each row names the matrix row it holds open. To `RESEARCH-BRIEF.md` (law) or `BROKER-QUESTIONS.md` (practice) as the
lead routes them.

1. **Kuwait Civil Code, Law 67/1980, Art. 196** ("العقد شريعة المتعاقدين، فلا يجوز نقضه ولا تعديله إلا باتفاق الطرفين
   أو للأسباب التي يقررها القانون"): the article number and wording are cited from memory, grade "to verify" against
   the Gazette text. Rows X-E8-05, X-E8-06, SCN-001, SCN-008.
2. **Restitution of an advance after the sale is cancelled** (Civil Code, the articles on the effects of rescission):
   not located. Row X-C35, SCN-008.
3. **The GCC Common Customs Law's articles on re-export and abandonment of goods that can't be released**, and how
   customs in Kuwait orders the re-export or destruction of goods banned after shipment (a ban's own instrument may
   say). LKW holds the CCL corpus; this agent didn't read the article numbers. Rows X-E4-05, X-C06, X-C27, X-C29, SCN-003.
4. **Whether a broker files the declaration at the port the vessel was diverted to, or the original port transfers it
   in MicroClear** (customs practice). Row X-C21, SCN-005. To `BROKER-QUESTIONS.md`.
5. **How a short or excess landing reaches the declaration in Kuwait** (the outturn report from KPA or the terminal,
   and whether the broker amends the declaration or customs does): practice not found. Row X-C22. To
   `BROKER-QUESTIONS.md`.
6. **Split payment terms in practice for Kuwaiti importers** (how often a deposit and a balance under a collection or
   against a copy of the bill): Practice, no figure found. Row X-C34, SCN-004.
7. **An issuing bank's failure to honour in time (UCP 600 Arts. 14(b), 16(d))**: no walk or by-hand run times the
   issuing bank against its five banking days with Kuwait's holidays (PST-001 covers the holidays). Whether Sila should
   flag the bank late is the owner's call (principle 7: the bank decides). Row X-C19.
8. **Agency acts on Sila (E4 by the agency itself)**: the server has no setting for `agenciesAct` (`env.ts`; only
   `AGENCY_PREVIEW`), so the agency's own decisions (a test, a refusal, an undertaking, another path) were not run as the
   agency; the walks run them in core only, where the switch is set by the test. Rows X-E4-01, X-E4-11.
9. **The full regulated, turns, deals and outsiders shares** were not run here (only their quick samples); their last
   record is CI's release run. Rows G-05, G-13, G-20, G-26, G-31, G-37 to G-39 (goods class pairs).
