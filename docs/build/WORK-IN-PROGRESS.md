# Sila: where the work stands, 1 January 2027

This is the state of the work tonight: what is on Test, what is finished but not yet on Test, what is being done now and how, and how to check each item in the morning. The second half of this PDF is the record of everything already done since the developers' audit of 26 December (audit 228), with the reason for each fix.

## Where things stand

| What | Where it is |
|---|---|
| Production | Unchanged. Nothing goes to Production without the owner's word, each time. |
| Test | Release AAA (commit a4419418, release run 53068476323): all the audit 228 fixes marked "Fixed" in the second half. |
| Committed, not yet on Test | 24 commits after AAA on branch `wip/fix-r3-2026-12-24`: audit run 2 parts 1 to 7 and 10, the fix from the Russian platform, and 16 other fixes (listed in the second half under "Other fixes since the audit", marked "With the run 2 batch"). |
| Being done now | Audit run 2 part 8 (customs tools). |
| Still to do | Audit run 2 part 9 (Arabic and public text). |
| Then | Part 11: every check, one push, the change run, the release run, the deploy to Test, RELEASES.md. |

Why nothing of run 2 is on Test yet: the owner asked for the work to be finished and proven as one batch before it is pushed, so each push is a whole, tested change and the runs are paid once.

## How to check the work in the morning

1. The branch `wip/fix-r3-2026-12-24` has every commit; each commit message names the audit cards it fixes.
2. The change run on that branch shows the checks passed: types, lint, the build, the core and database tests, the walks and the coverage floor. The release run then confirms the whole set.
3. On Test (https://sila-iyj8.onrender.com), each row below says what to look at. RELEASES.md gets the batch's row with its commit once it is live.
4. This document is regenerated as each item lands; its "State" column is the truth at the time of printing.

## Done tonight: part 6, verification and access

| Card | What the audit saw on Test | How it is solved (the rule fixed) | State | How to check it |
|---|---|---|---|---|
| t1-01 | the card reads "Sila's checks: 7 passed", and its passed list includes "Sanctions lists — No match for the company or its people on the UN Security Council list of 1 Jan … | The slice that loads a verification file now loads its screening result, so the review card and the approval read the same one. | Done (commit 641dfc5a, not yet on Test) | Open a company under review that has a screening hit: the card and the approval show the same result. |
| t1-04 | "Politically exposed people — High — A possible politically exposed person acts for it, not yet reviewed". Monitoring: "Yousef Al-Khaled: يوسف الخالدي (Q2578232) · Mayor … | The politically exposed persons query asks Wikidata for a date of death; only the living count (in office now or in the last five years). | Done (commit 641dfc5a, not yet on Test) | Due diligence on a name shared with a deceased former office holder shows no PEP finding. |
| t1-24 | "Sila's checks: 7 passed / Authorised signatory / PAM-SIG-731942: uploaded, to be checked against the issuer / Open". This shows after "Signature authentication … … | A checked paper's line on the review is matched by the paper's library name and shows its result; the review no longer repeats a paper's line as evidence. | Done (commit 641dfc5a, not yet on Test) | Review a company whose signature authentication was checked: the result shows once, with who checked it and when. |
| t1-26, t8-10, t7-09 | "Search by company, person, e-mail or identifier". The application reference "KYB-JCSWMBP4X2T6TEB8" finds nothing; the company's name finds it. | Search finds a review by its number; ten reviews per page; an officer accepts the terms for themselves. | Done (commit 641dfc5a, not yet on Test) | Sila admin reviews page: search a review number; page through; an officer's first sign-in asks them to accept. |
| t1-27 | on all nine papers the reader's answer had `"doubt":["issuingBody"]` with the right body read ("Ministry of Commerce and Industry", "Public Authority for Manpower", … | A Kuwaiti company's paper takes its issuing body from the paper type (the Ministry of Commerce for a CR, and so on); the field is no longer asked. | Done (commit 641dfc5a, not yet on Test) | Add a commercial registration: no issuer field; the paper shows the Ministry of Commerce and Industry. |
| t1-03 | for the verified company, "Change" opens a plain text field holding "شركة دار السعادة للتجارة العامة ذ.م.م" with "Save". It asks for no paper and sends no review. The … | A verified company's Arabic legal name changes only with a commercial registration that states it: a new field on the CR form, the change goes to the reviewer; the settings page refuses it. | Done (commit 641dfc5a, not yet on Test) | As a verified company: settings refuse the Arabic name; the CR upload asks "Legal name in Arabic, as on it"; the reviewer sees the change. |
| t1-09 | "Chamber membership (KCCI) — Not uploaded yet", counted as "1 still coming in", after the three papers were checked. | Chamber membership is asked of no one; a certificate already given stays on the account. | Done (commit 641dfc5a, not yet on Test) | Register a brokerage: its papers list has no chamber membership. |
| t1-10 | the importer is asked for "Commercial registration / Import licence (Ministry of Commerce and Industry) / Signature authentication (Public Authority for Manpower)". The … | The statement of legal address, stamped with the company's stamp, is asked of a Kuwaiti importer as Customs Instruction 28/2020 (first article) lists it; it carries no number and its issuer is the company itself. The instruction is in the law corpus. | Done (commit 641dfc5a, not yet on Test) | An importer's papers page lists "Statement of legal address"; the reviewer's card shows it. |
| t1-13 | "Fahad Al-Sa'adoun" is "FA" in the header, the team list and the signing panel. "سالم العنزي" is "س‌ا", and "يوسف الخالد" is "ي‌ا". The messages skip the article. | One initials rule for every avatar: the first letters of the first two words, a leading "Al-" or "ال" left out. | Done (commit 641dfc5a, not yet on Test) | A person shows the same initials on the team page, the header, the signing drawer and messages. |
| t1-14 | the current password typed as the new one is accepted: "Password changed". | A new password can't be the current one: the sign-in realm's password history policy, the one rule for the reset link and Keycloak's own page; its refusal is worded in both languages, and the reset page says it. The setting must also be made in each sign-in's admin console, as a realm file is read only on first start: Test with the deploy, Production on the owner's word. | Done (commit 641dfc5a, not yet on Test) | Reset a password to the same one: refused, "not your current password". |
| t1-25 | maildrop.cc gets "High: a throwaway mail service". guerrillamailblock.com gets nothing of the kind, and instead links unrelated companies: "T4 Coastal Distribution FZE … | The public list of 12,730 throwaway mail domains (CC0, read 1 January 2027; server/assets/disposable-mail.txt, with its source and date) is checked before the mail servers; a free or throwaway mailbox never links two companies in the reviewer's hint. | Done (commit 641dfc5a, not yet on Test) | Register with an address at guerrillamailblock.com: the review says it is a throwaway mail service and names no other company. |
| t3-15 | The licence was typed "CBP-2026-1187" and is kept and shown as "CBP20261187". The company licence "CB-2026-0733" is kept as typed. | A licence number is kept as printed ("CBP-2026-1187"); it is still compared without spaces, dashes and case. | Done (commit 641dfc5a, not yet on Test) | Add a broker licence with dashes: it shows as typed. |
| t5-05 | the broker's state carries 34 other brokers, 37 carriers, banks and agencies, each with contact e-mail, CR, licence and address. Examples: humoudfhalsabah@gmail.com, … | A company the viewer deals with on none of its files, appointments, messages or requests arrives as a directory entry only: names, city, kind, standing, a brokerage's licence, a carrier's code. Never its e-mail, registration, licences, customs code, address or papers. | Done (commit 641dfc5a, not yet on Test) | As a broker, read /api/state: other brokers and carriers carry no e-mail, CR or address. |
| t5-26 | 200 `{"result":null,"changed":false}`. Other commands on that file answer 404 (correctDetails) or are refused with a reason (sendMessage). | Reading messages on another company's file answers "not found", as every command on it does. The rule that answers "not found" now finds the file whichever argument of a command names it. | Done (commit 641dfc5a, not yet on Test) | Call readMessages with a file number that isn't yours: 404. |
| t8-08 | "Choose where to work. Your account isn't part of a company yet. Register your company". - In Arabic: "اختاروا الجهة. حسابكم ليس مرتبطاً بأي شركة بعد. سجّلوا شركتكم". - … | The account reports a seat at an agency whose desk isn't open on Sila yet; the page says so. Before, the seat was dropped and the officer was asked to register a company. | Done (commit 641dfc5a, not yet on Test) | Sign in as an officer of an agency whose desk is closed: "The desk of … isn't open on Sila yet", no registration link. |

Proven on this machine: both typechecks, lint, the wording, values and facts checks, all 381 quick walks and the unit tests of every file part 6 touches. The database tests (the projection, the domain check, the sign-in) can't run on this machine; the change run covers them.

## Done tonight: the fix from the Russian platform

**What was wrong.** A broker who opens a file for its client while the goods are already on the way, without the supplier on Sila, got a file that started from the beginning and asked the supplier for a pro forma invoice, a document of a deal already concluded.

**How it is solved, as the Russian repository solved it.** Under open account and cash against documents, the pro forma is not wanted once the commercial invoice is on the file, and a deal's pro forma is no longer pending once the goods have shipped. When the invoice arrives on a file still waiting for the deal, the supplier is asked only for its other open documents and the forwarder is asked as usual; an invoice that changes the payment terms redoes the requests, with a history line for each document no longer needed.

**State.** Done (commit 641dfc5a, not yet on Test); all 381 quick walks and the payment, pro forma and collection tests pass.

**How to check it.** On Test, as a broker, open a file for a client with the goods already shipped and add the invoice: no pro forma is asked, and the supplier's request lists only what is still open.

## Being done now: part 8, customs tools

| Card | What the audit saw on Test | How it is solved (the rule fixed) | State | How to check it |
|---|---|---|---|---|
| t7-03 | "MCI-T7-11-2027" gives "Registered documents / Insurance certificate · MCI-T7-11-2027 · T7 Al-Bayan Customs Clearance Co. W.L.L. / View" beside a green ShieldCheck. The … | The green shield goes only on a document its issuer sent on Sila. A document another company added shows who issued it and who added it, received outside Sila. | To do | Customs look-up of a certificate the broker uploaded: no shield; "issued by …, added by …". |

## Still to do: part 9, Arabic and public text

| Card | What the audit saw on Test | How it is solved (the rule fixed) | State | How to check it |
|---|---|---|---|---|
| t1-17 | The client row reads "دُعي اليوم: بانتظار تسجيله وتفويضكم". - The confirmation reads "أرسلت صلة الدعوة إلى ⁨T1 Al-Nakheel Food Trading Co. W.L.L.⁩ بالبريد. لتصله أسرع…". … | A company takes the feminine in Arabic everywhere: the invited-client messages carry its gender as the dialog does. | To do | Invite a client: the row and the notice read in the feminine. |
| t2-14 | "أدخل مبلغًا من 1.000 د.ك …", in the singular, where every other Sila sentence addresses the company in the plural ("أدخلوا", "حاولوا"). | The amount refusal addresses the company in the plural, as every other sentence does. | To do | Enter a bad amount in billing: "أدخلوا". |
| t1-29 | "ملفات الشحنة التالية (5) مجانية". | The free-files count goes through the plural rule in the sentence, no brackets. | To do | Billing: "ملفاتكم الخمسة التالية مجانية". |
| t8-13 | "None of the 1 people who act for it holds or recently held a public position there". | Every count goes through the plural rule in both languages, including the PEP line; a guard holds it over the catalogue. | To do | A company with one signatory: "None of the 1 people" is gone. |
| t5-15 | "موقوف: تفشي إنفلونزا الطيور، باستثناء فيما عدا المعالجة حراريا بدرجة كافية …". The exception is said twice. | An exception is said once: the ban sentence no longer adds "except" before an exception that carries its own. | To do | A bird flu ban with an exception reads one "except". |
| t5-16 | "⁨Hat-forms, hat bodies and hoods of felt, neither blocked to shape nor with made brims⁩: أعلى بكثير من سعر واردات الكويت…". The English Comtrade heading sits inside the … | The price sentence names the goods by their Arabic tariff name, not Comtrade's English heading. | To do | An over-price flag on an Arabic screen names the goods in Arabic. |
| t5-03 | the Arabic goods name prints as "راوترز (موجه مسارات) وهوبز (مو ز ع)؛ أجهزة نقطة الوصول اللاسلكية (WAP)". The word "موزّع" is broken into disjoined letters. The screens … | The PDF record shapes Arabic with its combining marks, joined as on screen. | To do | The record of a file with "موزّع" prints it joined. |
| t1-28 | the heading "سجّلوا مكتب التخليص" and "تأتي أوراق مكتبكم" appear above the section "التالي: أوراق شركتكم". The signatory line reads "يعتمد البيانات ويدير الفريق". | One name for the brokerage on its registration page, and "declarations" said as البيانات الجمركية. | To do | Register a brokerage in Arabic: one name throughout. |
| t1-05 | "للاستفسار عن هذه الشروط راسلونا على {⁨email⁩}." and "تكتب الشركة التي تعترض على رسم إلى صلة على {⁨email⁩}". The same holds on the privacy policy (3 places) and the eBL … | The Arabic legal pages show Sila's contact address: the placeholder is found whatever direction marks surround it. | To do | Arabic terms, privacy and eBL Rulebook pages show the address. |
| t1-07, t1-08, t1-32 | /solutions/banks/: "One PDF to verify — A document set with each document's fingerprint, verifiable by its reference." - /solutions/exporters/: "… buyers and banks can … | The public site claims only what is built: no "verify by number", no AI (documents are read by OCR and fixed rules), anyone on a company's team signs for it. | To do | The banks, exporters, brokers, government, checks and security pages and the FAQ. |
| t8-12, t8-11 | "The PDF carries an embedded file, embedded files. Save it as a plain PDF (print to PDF) and upload that." | A PDF problem is named once; an unsupported upload is refused in Sila's words, in both languages. | To do | Upload a PDF with embedded files, and a file of the wrong type. |
| t3-11 | Screens show UTC: "1 Jan 2027, 11:30 (UTC)", "10:45 (UTC)", "Code confirmed at 09:07 (UTC)". The Record (PDF) shows Kuwait time with no label ("12:00"). | One clock: Kuwait time, labelled the same on every screen and in the PDF record. | To do | A time on screen and in the record read the same, labelled Kuwait time. |

## Then: part 11, prove and ship

1. `scripts/check.sh --db` locally on what the parts touch, then one push of all the commits to `wip/fix-r3-2026-12-24`.
2. The change run (about 25 minutes). Then `scripts/promote.mjs` into `sila-redesign`, and the release run.
3. Deploy to Test, set the password history policy in Test's sign-in, add the batch to RELEASES.md.
4. Remove the audit's test companies on Test (the owner's answer Q8), then reload and film every window once the baseline is right (t6-01).
5. Production only on the owner's word.

## Not done in run 2, and why

- Not a defect: t1-06, t1-19, t1-21, t2-22, t3-18, t5-09, t5-18, t5-20, t7-08, t8-07, t8-15; t2-07 and t4-19 are by
  earlier decisions.
- Later: t4-05 (reader), Q1 and t1-06 (Test memory upgrade).
- To check, not yet a Sila fix: t2-05 (KNET on Test fails at once: Tap's test setup).

