# 20 · Agencies and exporter checks

Written 3 October 2026. It follows 18 §6: what was built, and what was decided about the rest.

## 1. The agency desk

Kuwait's customs single window (MicroClear, Cabinet Resolution 73/2015) routes a declaration to 18 agencies. It does so only once the broker files, usually after the goods arrive. The agencies get the declaration and scans: no notice before arrival, and no way to check a certificate is genuine.

Sila gives each agency that approves goods a free desk, as Sila for Customs does for customs:

| | What it does |
|---|---|
| **Who sees what** | A file shared before arrival reaches the agencies whose goods it carries, by KGAC's agency numbers in the tariff: PAFN (2) for food, PAI (5, 51–53) for KUCAS goods |
| **Overview** | Arriving files with their certificates, the exporter's verification and the booking; what's booked; open questions |
| **File** | Certificates and the agency's own release item; book sampling or inspection (day and place), which the importer and broker see on that item; mark the certificates checked once they're in (signed; "not a release"); the goods lines that need the agency; questions to the broker; history and access log |
| **Questions** | Same mechanism as customs: the question becomes a checklist item named for the agency. The broker's page is now "Government questions" and names who asked |
| **Look up and verify** | The customs look-up, limited to the agency's files |

The release itself stays in the agency's own system. In the demo: PAFN (Dana Al-Shatti, head) and PAI (Sara Al-Qattan, head) from the workspace chooser.

## 2. Continuous exporter verification

Every foreign exporter carries four checks, each with where it was made:

| Check | Made against |
|---|---|
| Company registry | The national registry: China's enterprise credit register, India's MCA with the DGFT exporter code, Türkiye's MERSIS, Germany's Handelsregister, and so on |
| Signatory | Registry extract, board resolution or power of attorney |
| Bank account | Bank letter, or a test transfer the exporter confirms |
| Chamber of commerce | Certificate of origin numbers confirmed with the issuing chamber |

Monitoring runs all the time, not yearly:
- **Sanctions:** screened every morning at 06:00 against the UN, Kuwait, US and EU lists.
- **Registry:** watched daily for changes in name, address, directors or status.
- **Changes in Sila:** a new bank account or signer holds that check until Sila makes it again. The exporter can change its bank account from its request link; its buyers see the change at once ("don't pay the new account until Sila confirms it's theirs").
- **Patterns:** the same invoice number at different prices across files goes to Sila's reviewers.

Sila's reviewers work the alerts on Admin › Monitoring: clear (the check stands again) or suspend the company. Customs and the agencies see the exporter card on every file, and an on-hold exporter raises a signal.

**Correction made.** The value-per-kilo signal now compares only with files shared at the same post (one trader's prices are not used against another's without a consent basis, 10 §6).

## 3. Decided

| Topic | Decision |
|---|---|
| **Reference before customs' own** | The Sila file number is the pre-arrival reference. Customs gives no number before sea or air arrival (only land, Instruction 24/2026). Customs can already look a file up by it; later numbers (manifest, declaration) attach to the same file. If KGAC issues a pre-arrival number, Sila adopts it |
| **MicroClear integration** | Sila covers the weeks before the declaration; MicroClear the declaration, duty, inspection and release. The link is only the handoff: data in instead of retyping, outcomes back. Not a priority until KGAC agrees a pilot |
| **Shipping agents' cargo lists** | Parked until the pilot. Agents start as suppliers do: answering requests (arrival notice, delivery order) by link. Container positions come from the lines' own tracking and AIS, not from agents |
| **Corridors** | Parked: they pay off only when both ends and most of the trade run through the platform |
| **AI reading of uploads** | Agreed: invoice, packing list, transport document, certificate of origin and regulated-goods certificates; every field linked to where it was read; uncertain fields confirmed by the uploader; then the same checks. Runs in Kuwait in production |

## 4. Filing declarations

CargoX holds no brokerage licence. In Abu Dhabi the law lets a company file its own declaration, so companies (or their clearing agents) file through CargoX, the channel Abu Dhabi Customs approved. In Egypt CargoX carries only the exporter's documents; the importer or broker files in NAFEZA.

For Kuwait, the first question for KGAC is whether a company may file its own declaration (06 §4b: unconfirmed).
- **If yes:** importers file through Sila, brokers become optional. The Abu Dhabi route.
- **If no:** Sila needs its own licensed brokerage. Proposed in two steps: brokers stay free now, with the importer owning the file and free to switch broker; once filing is near automatic (or the channel exists), Sila's own brokerage takes clean, verified files at a low fixed fee. This changes the "partners over enemies" principle and waits for a decision.
