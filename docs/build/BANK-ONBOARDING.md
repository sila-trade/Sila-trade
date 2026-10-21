# Bank onboarding: where it stands and a stricter standard

Written 21 Oct 2026 for the owner's decision.

## Decided (21 Oct)

Banks get in touch: no bank signs itself up on Sila. Its link shows Sila's contact e-mail where other parties have
"Create my account" or "Register", and the server refuses a bank's account request (`bank_by_contact`). Sila's team does
the onboarding with the bank, then adds it (admin, Organisations, "Add a bank") and its first person, which opens its
account, verified. A bank no longer gives papers to be verified; its people may still keep its licence (BIC, LEI) and
its authority to sign. A bank still acts on a file from its link as before; the stricter checks below are Sila's
team's checklist for the onboarding, not screens.

A bank on Sila issues a letter of credit, examines or presents documents, refuses or honours them, releases them,
sends its advice, and holds an eBL's title. Each of those acts has legal effect between the parties (UCP 600, URC 522,
Law 20/2014 Art. 9, 11). The bar for who may act as a bank should be higher than for a supplier or a forwarder.

## How a bank gets on Sila today

| Way in | Who starts it | What is checked | What it can do |
|---|---|---|---|
| The importer names its bank on a file (credit or collection) | Importer | The bank must be on the Central Bank of Kuwait's list of licensed banks (`banks.ts`, 21 banks), and the e-mail must be at that bank's own domain (`licensedBank`, `atBank`) | Everything a bank does on that file, from the file's exchange space, without registering or being verified (unless an eBL passes through it) |
| The seller names its own bank | Seller | Any name, any country, any well-formed e-mail | Sees the banking side of that file; holds an eBL only once registered and verified (`mustRegister`) |
| The bank registers from its link | Bank | Bank licence (with BIC, in valid form; LEI optional, checked against the LEI register) and authority to sign (names of signatories); sanctions on the bank and its people; e-mail domain; one Sila reviewer checks each paper with its issuer and decides | Listed in the directory for others to pick; holds eBLs |
| Sila staff add officers at a bank | Sila admin | Nothing beyond the admin's own judgement | Officers act on the bank's files |

The sandbox adds **Sila Test Bank**, which accepts any e-mail. It exists only in the sandbox (`banksHere`), and on hosted
it is the bank the owner's own files went through (SF-26-01032, 01033, 01040). It stays until the pre-launch cleanup.

## Gaps

1. **The importer's bank acts on trust in an e-mail domain.** Any address at `nbk.com` can issue a credit or refuse
   documents on a file. Sila doesn't know the person is in trade finance, or that the bank has agreed to work on Sila.
2. **Who signs at the bank is self-declared.** A bank that hasn't given its authority to sign types any name. The
   e-mailed code proves the mailbox, not the authority.
3. **Verification is thin for a bank.** BIC is checked only for its form, LEI is optional, and nothing ties the BIC,
   the LEI and the name together. The home regulator's register is checked by hand, with no record of where. One
   reviewer approves alone. There is no country risk check (FATF lists) and no standard due diligence questionnaire for
   a foreign bank.
4. **No separation inside the bank.** The officer who examines documents also records the outcome. Trade finance teams
   normally work maker-checker.
5. **Dead rule.** `bankConfirmed()` in `banks.ts` (take a credit only from a verified bank or one reached at its own
   domain) is not called anywhere. The domain check at naming does that job now; the function should go or be wired.

## Proposed standard

**Onboarded at the institution level, before any act with legal effect.** Sila's staff onboard a bank as an
institution, with the bank, not from a file link:

- **Licence**: the Central Bank of Kuwait's register for Kuwaiti banks; for a foreign bank, its home regulator's public
  register. The reviewer records the source and date.
- **BIC and LEI, both required**, cross-checked automatically against the free GLEIF–SWIFT BIC-to-LEI file (monthly)
  and the GLEIF record: name, address, status, parent.
- **Sanctions and country**: the bank, its parent and its directors screened daily (as now); a bank in a country on
  FATF's high-risk or increased-monitoring lists weighs high. No shell bank (Law 106/2013 Art. 8, already cited).
- **Foreign banks**: the Wolfsberg Correspondent Banking Due Diligence Questionnaire (CBDDQ), which most banks already
  publish, attached to the application.
- **Who acts**: the bank's list of authorised signatories, and named trade finance officers, each with their own
  account and a passkey. Every officer's e-mail is at one of the bank's confirmed domains. No desk-link signing for a
  consequential act.
- **Two Sila reviewers** approve a bank (four-eyes). Reviewed once a year, plus the existing LEI registry watch.

**Before onboarding, a bank still gets value.** It receives the request and sees what the importer shared. Its decisions
reach the file the way they do today without Sila: the importer uploads the bank's own document (the credit as advised,
the bank's advice, its refusal notice) with the bank's reference, recorded as the importer's upload. Sila never shows an
unonboarded bank as having acted.

## Decisions for the owner

1. **Strict or interim.** (a) No bank acts on Sila until onboarded, with the importer uploading the bank's documents
   meanwhile; or (b) keep today's domain-trusted link for the 21 licensed Kuwaiti banks until each is onboarded,
   labelled as such on the file. Recommended: (a) for production, (b) only for the pilot banks we sign up.
2. **Who starts onboarding.** Sila staff only (recommended), or a bank may still apply from its link and wait for review.
3. **Foreign banks.** Onboarded to the same standard, or view-only unless an eBL passes through them. Recommended: the
   same standard; view-only until then.
4. **Maker-checker inside the bank.** Required for refusals, honours and releases; optional, set by the bank's admin; or
   not at all. Recommended: optional, set by the bank.
5. **Four-eyes at Sila** for approving a bank. Recommended: yes.

Once these are decided, the build is: an institution-level bank application (admin side), the BIC-to-LEI cross-check,
FATF country weighting, officers with passkeys only, the act gate on unonboarded banks, the importer's upload of bank
documents as the fallback, and two-reviewer approval.
