# The Russian business plan's revenue (brand/deck/build_plan_ru.py, "Прогноз выручки"): revenue only, RUB bn, by stream,
# in 2026 prices (no indexation), import volume held flat at 2025's level.
#
# The plan starts from the mandate, as CargoX's did in Egypt (owner, 9 Nov): the trade documents behind every import go
# through Sila before the goods arrive, by a decision of the Government and FCS. A trial in 2027, mandatory for every
# import from 2028. Russia has no channel for these documents today (research/notes/15_ext_russia_market.md §9):
# customs gets the carrier's preliminary information and the declarant's copies, nothing from the documents' issuers.
#
# The importer pays (owner, 10 Nov: "importers pay"). In Egypt the foreign exporter pays CargoX; in Russia the fee is the
# Russian importer's, in roubles: the party the rule binds and the state can hold to it, with no payment from abroad.
#
# Every figure is volume x share x price, by year:
#   import declarations  about 2.4m a year (FCS released 3.88m declarations in 2025; Central e-customs' mix is 63%
#                        imports; §5 of the note). One import declaration stands for one filing.
#   filing fee           RUB 3,000 a filing (about USD 35, CargoX's share of an Egyptian filing: USD 31-35), paid by the
#                        importer. Before the mandate, importers who choose Sila for its faster release: 3% of import
#                        declarations in the 2027 trial (one electronic declaration centre of 16). 80% of import
#                        declarations in 2028, the first mandatory year (exemptions and the switch-over), 95% from 2029.
#   declarations         Sila in FCS's register of customs representatives (no change of rule needed), filing from the
#                        checked documents it already holds for every import, at the bottom of today's open price lists
#                        (RUB 12,000 a declaration; RUB 12,000-26,000 quoted, Aug 2026): 2% of import declarations in
#                        2028, rising to 20% by 2035 (owner, 10 Nov: the old 8% underestimated it).
# The Eurasian Economic Union step (the same rule for the Union's other members) and banks are not in these figures.
YEARS = list(range(2027, 2036))
IMPORT_DECL = 2.4e6
FILING_FEE, DECL_FEE = 3000.0, 12000.0
# share of import declarations filed through Sila: by year of the mandate (0 = its first year), 0.95 after
COVER = {0: .80}
# before any mandate, importers who choose Sila for its faster release
VOLUNTARY = {2027: .03, 2028: .04, 2029: .05, 2030: .06, 2031: .07, 2032: .08, 2033: .09, 2034: .10, 2035: .10}
# Sila's own declarations, by year of the mandate, once every import's documents are in Sila
DECL = [.02, .05, .08, .11, .14, .16, .18, .20]
# and without a mandate: declarations only for the importers who chose Sila
DECL_VOLUNTARY = {2028: .005, 2029: .01, 2030: .015, 2031: .02, 2032: .025, 2033: .03, 2034: .035, 2035: .04}
FILING, DECLARING = "Плата за подачу", "Декларирование"


def shares(mandate=2028):
    """the two shares of import declarations, by year: filed through Sila, and declared by Sila"""
    out = {}
    for y in YEARS:
        k = y - mandate
        filed = VOLUNTARY.get(y, 0.0) if k < 0 else COVER.get(k, .95)
        declared = DECL_VOLUNTARY.get(y, 0.0) if k < 0 else DECL[min(k, len(DECL) - 1)]
        out[y] = (filed, declared)
    return out


def plan(mandate=2028):
    s = shares(mandate)
    return {FILING: {y: IMPORT_DECL * s[y][0] * FILING_FEE / 1e9 for y in YEARS},
            DECLARING: {y: IMPORT_DECL * s[y][1] * DECL_FEE / 1e9 for y in YEARS}}


def total(o, y):
    return sum(v[y] for v in o.values())


CASES = {"План": plan(), "Обязательный порядок с 2030 года": plan(mandate=2030), "Без обязательного порядка": plan(mandate=2100)}

if __name__ == "__main__":
    for name, o in CASES.items():
        print(name)
        for s, v in o.items():
            print(f"  {s:18}", " ".join(f"{v[y]:5.2f}" for y in YEARS), f"| 2027-35 {sum(v.values()):5.1f}")
        print(f"  {'итого':18}", " ".join(f"{total(o, y):5.2f}" for y in YEARS), f"| 2027-35 {sum(total(o, y) for y in YEARS):5.1f}")
    print("shares (filed, declared):", {y: tuple(round(x, 3) for x in v) for y, v in shares().items()})
