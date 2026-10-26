# How each government body works a consignment, and what Sila does for it

One section per body, from its own seat: what it decides and how it works an import today, from its own law (the
texts in `web/public/law/`) and what is published about its practice; what Sila gives it and asks of it now; where
the two part; and the scheme Sila should run for it, as PAFN's and PAI's are written in `web/src/lib/sila/agency.ts`.
What is in the law is cited. What only practice settles (which system it decides in, how long a step takes) is marked
**to confirm with the body**: Kuwait's government sites don't answer from outside Kuwait, and little of their practice
is published.

Today only PAFN (Resolution 6/2023) and PAI (KUCAS) have a scheme on Sila. Every other body runs on one generic
template (`OWN` in `agency.ts`): it sees the files whose goods the tariff names it on, Sila runs no checks for it, it
has no plan step, it marks the documents checked and records "Released" or "Refused" with its reference. The documents
each body's law asks for are modelled in depth (`regulation/requirements.ts`); how the body works the consignment is
not.

## 1. PAAF: the Public Authority for Agriculture Affairs and Fish Resources

### What it decides

Two quarantines, two departments, two laws:

| | Veterinary quarantine | Agricultural quarantine |
|---|---|---|
| Department | Animal Health Department (KGAC's number 24) | Plant Resources Sector (26) |
| Goods | Live animals (fish and birds included), animal products (meat, milk, eggs, semen, embryos), animal wastes (hides, wool, bones), feed with animal ingredients, veterinary biological preparations | Plants and their parts, seeds, plant products that can carry pests (grains, fruit, vegetables, cut flowers), soil, fertilisers, bees, pesticides |
| Law | GCC Veterinary Quarantine Law (Kuwait Law 2/2013) and its regulation (Decree 151/2015) | GCC Agricultural Quarantine Law (Kuwait Law 19/2009); GCC Pesticides Law (Law 21/2009) |
| Decides | Entry of the consignment, the quarantine period, return or destruction | Entry of the consignment, treatment, return or destruction |

KGAC's number 1 (PAAF itself) covers lines the tariff gives PAAF without naming a department: live animals and fish.
Food of animal or plant origin also goes to PAFN for food safety; both release it.

### How it works a consignment

**Before the goods ship**

- The importer applies to PAAF on its form for the import licence, before importing (Vet Law Art. 3; Decree 151
  Art. 2). For plants, no consignment enters without an import permit (Agri Law Art. 15.1).
- The permit sets the conditions the exporting country's certificate must meet before the consignment leaves (Agri Law
  Art. 15.2). For animals it records the quarantine period PAAF sets (Decree 151 Art. 7).
- Pets and animals kept by licence (Decree 151 Art. 3):
  - PAAF's written approval, given on the animal's details, at least two weeks before shipping;
  - PAAF inspects the place the animal will be kept;
  - the licence is issued within a week of complete documents.
- Barred from import: species threatened with extinction (CITES, IUCN), dangerous wild carnivores, venomous and
  constricting reptiles, primates. Licensed zoos and research bodies may import them with PAAF's approval (Decree 151
  Art. 4).
- Which system PAAF issues permits in, and how long it takes: **to confirm with PAAF**.

**With the consignment**

- Animal consignments from outside the GCC (Vet Law Art. 5; Decree 151 Art. 6):
  - a valid official veterinary health certificate from the exporting country, examined immediately before shipment,
    signed, stamped and attested;
  - a certificate of origin attested by the embassy;
  - CITES certificates for listed species;
  - for live animals, the ship master's or captain's report on deaths and contact during the voyage, handed to the
    quarantine **before unloading**.
- Feed: a veterinary certificate that it is free of disease, mycotoxins, blood and pork (Vet Law Art. 22).
- Semen, embryos and hatching eggs: a certificate of origin and a veterinary certificate, and samples are taken for
  tests (Vet Law Art. 16).
- Plants: the phytosanitary certificate of the exporting country's plant protection authority, meeting the permit's
  conditions (Agri Law Art. 15). Bees: a certificate that they are free of bee pests (Art. 16).

**At the border**

- Animal consignments enter only through entry points with a veterinary quarantine (Vet Law Art. 4b). Decree 151
  Art. 5 names them:
  - Kuwait International Airport;
  - the Salmi, Nuwaiseeb and Abdali land posts;
  - the Doha and Shuwaikh ports.

  **Shuaiba is not one of them.**
- Animals are held in the veterinary quarantine to be observed and tested before they enter (Vet Law Art. 4a), for the
  period on the permit (Decree 151 Art. 7). The importer feeds and cares for them until release (Decree 151 Art. 11).
- A certificate that falls short, or no certificate of origin: the animals are quarantined to establish they are free
  of disease, unless an import ban applies (Decree 151 Art. 8).
- A diseased animal is returned at the importer's cost, and the dead are burned and buried (Vet Law Art. 7). A suspect
  animal is held for at least the disease's incubation period (Art. 8).
- An infected consignment, one from an infected source or one under an import ban is returned at the importer's cost.
  If it can't be returned, it is destroyed without compensation (Decree 151 Art. 9).
- Plants are declared on arrival and inspected (Agri Law Art. 17–18):
  - The inspection is at the point of entry, or at the container's destination if it is sealed and labelled
    (Art. 18.1).
  - It takes place in official hours, except perishables and transit, which are inspected at any time on the
    importer's request for a fee (Art. 18.2).
  - Where the goods carry a pest or fall short of the law, PAAF notifies the importer in writing. Within a week the
    goods are treated, returned or destroyed (Art. 18.3). If treatment isn't available at the port, the importer
    moves the goods to the nearest point of entry that has it (Art. 19).
- Sand, soil and untreated organic fertiliser may not enter (Art. 20).
- Import bans by country and kind: an animal from a country where an epidemic disease exists doesn't enter (Vet Law
  Art. 6). PAAF bans imports from affected countries or regions (for example avian influenza). How it publishes its
  bans: **to confirm with PAAF**.

**After**

- PAAF releases the consignment from quarantine. Customs releases restricted goods only on the competent authority's
  approval (GCC Common Customs Law Art. 24).

### What Sila gives PAAF now

- **Its desk:** the files whose goods the tariff names PAAF on.
- **The checklist:** the import permit, the veterinary and phytosanitary certificates, CITES and the certificate of
  origin, each from its law. The master's report is asked of the carrier's agent on arrival, before unloading.
- **Documents:** "Yours to check, under Documents", and one button to mark them checked.
- **Checks:** none. The documents are listed for PAAF to read.
- **Plan:** none.
- **Outcome:** "Released" or "Refused", with its reference.
- **Questions:** to the importer and its broker, as every body has.
- **Measures:** none. PAFN can put a product under a measure (sampling or a ban); PAAF can't.

### Where they part

1. **The outcomes don't fit.** PAAF doesn't "refuse" a consignment. It returns it, destroys it or treats it, and it
   holds animals in quarantine for a period. "Released / Refused" loses what the importer needs to act on: which of
   these, by when (a week from the notice), and at whose cost.
2. **The quarantine is invisible.** The longest step for live animals, the period on the permit, doesn't exist on
   Sila. The importer and broker see nothing between "documents checked" and "released".
3. **No checks, so no value before arrival.** The mistakes PAAF finds at the port can be read from the documents
   before the goods ship, as Sila does for PAFN:
   - the permit missing or issued after shipment;
   - a veterinary certificate issued after the goods shipped;
   - a certificate covering other packages or another weight than the packing list;
   - a certificate from another country than the origin.
4. **The entry point isn't checked.** A file of animals or animal products for Shuaiba is accepted without a word,
   although no veterinary quarantine is there.
5. **No bans.** PAAF's import bans are what it most needs applied before shipment. Sila has the mechanism (PAFN's
   measures) but doesn't give it to PAAF.
6. **One desk for two departments.** A plant inspector sees the sheep, and a veterinarian the tomatoes.
7. **No heads-up for the quarantine.** The quarantine has to prepare pens and veterinarians for a livestock ship. The
   desk lists arrivals, but nothing tells PAAF that 4,000 head land at Shuwaikh on Thursday.

### Its scheme on Sila

- **Its own scheme**, by department:
  - the veterinary quarantine for lines on numbers 24 and 1 (live animals, fish);
  - the agricultural quarantine for number 26;
  - a file with both kinds of goods goes to both.
- **Checks before arrival**, fixed rules on confirmed fields:
  - Import permit on the file, dated before the goods ship (Vet Law Art. 3; Agri Law Art. 15.1).
  - Veterinary certificate issued on or before the shipment date. Sila shows how many days before shipping; how long
    it stays valid is PAAF's to set by country (Decree 151 Art. 6).
  - Phytosanitary certificate issued before the goods left (Agri Law Art. 15.2).
  - Each certificate covers the packages and weight on the packing list.
  - Each certificate was issued in the country the goods come from.
  - The entry point has a veterinary quarantine (Decree 151 Art. 5). This also warns the importer and broker when they
    open the file, before anything ships.
  - No PAAF ban on the goods from their origin.
- **Bans as measures**, as PAFN has them: an import ban on a kind of goods from a country, recorded by PAAF's officer
  or by Sila's reviewer from PAAF's circular, with its reference. A file under a ban fails before shipping, and the
  importer is told.
- **The plan on arrival**, in PAAF's words:
  - Live animals: "Examined on arrival, then held in the veterinary quarantine for N days". N comes from the permit;
    the importer feeds and cares for them (Decree 151 Art. 7, 11).
  - Animal products, feed and biological preparations: "Inspected at the veterinary quarantine" or "Samples for
    tests" (Vet Law Art. 4a, 16).
  - Plants: "Inspected at the point of entry" or "Inspected at the destination, the container sealed" (Agri Law
    Art. 18.1). Perishables are inspected outside official hours on request (Art. 18.2).
- **Outcomes in PAAF's terms**, recorded from its own system with its reference:
  - Released.
  - Treated, then released (Agri Law Art. 18.3a).
  - Held in quarantine for observation. This doesn't end PAAF's part; the goods stay held (Vet Law Art. 8).
  - Returned to origin at the importer's cost. Within a week of the notice for plants (Vet Law Art. 7; Agri Law
    Art. 18.3b).
  - Destroyed (Vet Law Art. 7, 9; Agri Law Art. 18.3c).
- **Arrivals first:** live animals lead PAAF's desk by arrival day, with the head count and the vessel or flight. The
  morning e-mail customs has is offered to PAAF's officers too.

### For you to decide

1. **One PAAF account or two?** I recommend one PAAF account with the two quarantines as views of the desk. Each
   officer belongs to one and opens on it; the head sees both. The alternative is each department as its own agency.
2. **Who records PAAF's bans?** I recommend both: PAAF's officer, and Sila's reviewer from PAAF's circulars, as for
   PAFN.
