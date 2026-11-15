# Manual runs log (MANUAL-RUNS.md)

Each run: what it is, what was done by hand (every action, as which party), what each screen said where it matters,
and its findings (M-numbers). Set-up before each run (not part of the run): the local copy reset to an empty database,
and the companies every run shares (customs at Shuwaikh with its head, an officer and the pre-arrival desk; the brokerage
Al-Waha with its broker and clerk; the importer Bayan Foods Trading with its manager and a colleague; the brokerage
appointed) registered, verified and appointed by the set-up script (web/tests/e2e-live/parties.cjs). Those screens are
read by hand once, in the pass over the screens outside a file. Everything from opening the shipment on is by hand.

## Run 1: open account, sea, paper bill to the shipper's order, CFR Shuwaikh, LED lamps and ceiling fittings (KUCAS), China

File SF-26-01001, 15 November. Done by hand, in this order: the importer (Reem) opened the file in the wizard (new
supplier by e-mail, goods found by search, value, sea, CFR, open account, paper bill, Shuwaikh, its appointed broker,
documents sent on by hand); the broker (Khalid) read the request and accepted; the supplier (Chen Hao, on its link)
accepted the order, sent the proforma (reader filled 13 fields, all right), gave the dates, named its line by e-mail,
sent the commercial invoice (reader filled 25 fields, all right, code e-mailed), recorded the originals sent by DHL;
the line (Omar Haddad, on its link) sent the bill of lading (reader filled 10 fields, all right) and, once the goods
were in, the delivery order; the importer sent the documents on, recorded the originals received, sent the delivery
order to customs, and marked the goods released with customs' reference; the customs pre-arrival desk (Noura) read the
file and marked it reviewed; the broker read the declaration sheet (signing held until the delivery order), approved
and signed it through the sign-in window, and recorded it filed. 274 screens kept in English, 101 in Arabic on a phone,
50 e-mails read. Run artefacts, not findings: the server's clock can't move, so the bill is dated the day it was
uploaded and the line moved the arrival to the same day; later runs use documents dated in the past.

Findings:
- M1 (minor, search): "LED panel light" and "panel light" find indicator panels and photovoltaic cells, not the LED
  lighting fittings (9405.11, 9405.42); "LED ceiling light" and "LED light fitting" find them.
- M2 (minor, wording): the importer's overview says three times that the broker hasn't accepted yet (the lead, the
  broker step's row, and Who's on this file).
- M3 (minor, wording): the broker's request preview says the importer sends the delivery order; the importer's own
  checklist says the shipping agent issues it.
- M4 (for the owner, deadline): the bill of lading is due 2 days before arrival (3 Dec); customs at Shuwaikh asks to see
  the file 3 days before (2 Dec).
- M5 (minor, order): finished steps of the same day show in a different order on each party's page, not in the order
  they happen (the importer's list puts the bill of lading before the supplier's invoice; the broker's starts with it).
- M6 (minor, naming): the line the supplier named shows as "Shipping agent" on Who's on this file and the parties list.
- M7 (minor, wording): the consignee check says the bill is "endorsed to Bayan Foods Trading" before anyone recorded an
  endorsement.
- M8 (observation): the broker appointment's reference is Sila's internal id (MDT-NSTRYNHABXNH55HE).
- M9 (for the owner, title): the supplier is asked to courier the originals of a bill made out to its own order without
  being told to endorse them first.
- M10 (minor): the originals row gives the tracking number without the courier ("· 4729105836").
- M11 (minor, wording): once the importer records the originals received, its lead still says when and how they were
  sent.
- M12 (minor, Arabic layout): a company name ending in "Ltd." before Arabic punctuation has its full stop moved to the
  other side (the wizard's summary and its payment question).
- O1 (for the owner): an invoice dated the day after it was signed in Sila passes every check.

Run 1's fixes traced again to their sources on 15 November, after the owner's word that every defect be fixed at its root
(RUN-PLAN D611, D613, D618): M3 through one rule for who issues a row; M5 through one order for every party's steps; M7
by the consignee check saying how title passes and never where the bill is; M10 and M11 through the one answer for where
the originals are. M6 is not a defect: the company the supplier named issues the bill and, here, the delivery order, and is
listed by the role it has at arrival.

## Run 2: open account, sea, telex release, FOB Jebel Ali, Egyptian biscuits and wafers from a Dubai free-zone trader

File SF-26-01001 on a fresh local database, 15 November; finished the same day. Done by hand: the importer (Reem) opened the
file in the wizard (a supplier in the Jebel Ali Free Zone, goods made in Egypt shipped from a free zone, biscuits and
wafers by search, FOB, open account, paper bill with telex release, its own forwarder Al-Sour, broker chosen later); the
GAFTA certificate and the health certificate came onto the checklist by themselves. The supplier (Al Rimal, on its link)
accepted the order, sent the proforma (reader right on all 14 fields), the commercial invoice, the packing list, the GAFTA
certificate of origin and the health certificate. The forwarder (Al-Sour, on its link) booked, wrote to the supplier with
the vessel and cut-off, gave the dates, sent the telex-release bill of lading (reader right on all 10 fields) and its
freight invoice. The importer gave the file to its broker Al-Waha with customs' pre-arrival review on; the broker
(Khalid) accepted. Arrival was recorded (moved to 15 November so the file could go on; a run's own step); the forwarder
sent the delivery order (DAB-DO-26-1104, issued by the line's agent Dar Al-Bahar); the declaration sheet was ready, the
broker signed it and filed TD-26-1188410; customs' pre-arrival officer (Noura) read the file, its signals and questions;
the release was recorded with customs' reference KWSWK-REL-26-552301. Every e-mail was read in English and Arabic; each
party's screen in Arabic at phone width at every new state.

Findings so far:
- M13 (minor, plumbing): the supplier's e-mail after its proforma said "Upload what is asked above" with no list above.
  Fixed for every e-mail of the kind (RUN-PLAN D612); two more were found the same way.
- M14 (minor, wording): the certificate of origin's help said the seller's country's chamber issues it, for goods made in
  Egypt and sold from Dubai (D614).
- M15 (minor, reader): the certificate of origin read one goods line of two and cut the first description at its wrap;
  corrected by hand as the sender would, before signing. The health certificate covered 900 cartons of 1,400 from the
  same cause (D616).
- M16 (minor, order): the same as M5 on this file (D611).
- M17 (minor, wording): the wizard said the forwarder would be asked for the bill of lading and its freight invoice once
  the proforma is in; the file asked it for the bill and the delivery order, and the freight invoice after loading (D615).
- M18 (for the owner, money): the wizard said goods from a free zone pay Kuwait's duty, for Egyptian goods whose GAFTA
  certificate the file asks for and whose duty the estimate puts at none. The sentence now states the law's fact only
  (D619). Open: whether Arab goods sold out of a free zone keep GAFTA's exemption; the origin check takes the free zone
  from the supplier's company record, not from the file's answer (this supplier's record says none); and the declaration
  sheet reads the origin claim for GCC goods only, so Arab goods read "None" whether or not their certificate bears the claim out.
- M19 (minor, naming): Who's on this file called the forwarder "Forwarder and forwarder's agent"; the parties card,
  "Forwarder and agent at the port" (D617).
- M20 (for the owner, who acts and the declaration): the bill is the line's own (Jebel Feeder Lines) and the delivery
  order came from the line's agent (Dar Al-Bahar), but Sila made the Kuwaiti forwarder the file's agent at opening, told
  it to issue the delivery order, and the declaration sheet names "Forwarder's agent: Al-Sour". The importer's Correct
  the details has no field for the agent, so nobody on the file can put it right. A forwarder that books with a line
  collects the line's delivery order for its client; it is the agent only when it issues the bill (a house bill). Asked:
  whether the agent should be taken from the bill (its carrier's agent at the port of discharge) once the bill is in,
  the forwarder staying the one asked to send the delivery order.
- M21 (minor, wording): customs' value review said "Compared once the freight invoice is in" with the freight invoice in;
  the price had no CIF figure because one of the file's currencies had no exchange rate. The reason now comes from the
  value itself (customsValue): the freight invoice when the value is incomplete, the exchange rate otherwise (D620).
- M22 (minor, layout): on an Arabic page every cut English name lost its start ("...per carton 190531" for "Sweet
  biscuits, butter flavour, ..."): customs' goods rows and their price comparison. Every cut line now takes its own
  direction (globals.css .truncate, so every page that cuts a line is covered) and aligns with the page (D621).
- M23 (minor, wording): the broker's desk said of its client "1 open file · nothing outstanding" beside "1 ready to
  declare". "Nothing outstanding" meant no document missing and read as nothing to do; the card now names only what is
  still needed (requests-words.ts clientCardWords, D622).
- M18 addition: customs' origin card says both "shipped from a free zone" (from the file) and "Not out of a free zone"
  (from the supplier's company record, which names no free zone), as met.
- Seen, not defects, noted for later: a delivery order with no date of its own takes the upload's time as its date; the
  duty table shows 0% for the GAFTA lines without naming the agreement on the row; the broker's desk says "nothing
  outstanding" beside "1 ready to declare"; the forwarder's link keeps the title "The delivery order" after it is sent;
  the duty reads "—" locally because no exchange rates are loaded (the local copy, not the product); on a phone a " · "
  between a text and a company's name can end a line, the name wrapping below (the broker's sheet's subtitle), as every
  " · " in the app wraps: a change would touch some 86 places.
- Seen, not a defect: the forwarder's link draws its secondary button (Upload) before its main one (message the
  supplier), the main one styled as such.

