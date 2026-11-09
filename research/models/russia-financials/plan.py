# The Russian business plan's revenue (brand/deck/build_plan_ru.py, "Прогноз выручки"): revenue only, RUB bn, by stream,
# in 2026 prices (no indexation), import volume held flat at 2025's level.
#
# The plan starts from the mandate, as CargoX's did in Egypt (owner, 9 Nov): the trade documents behind every import go
# through Sila before the goods arrive, by a decision of the Government and FCS. A trial in 2027 (free), mandatory for
# every import from 2028. Russia has no channel for these documents today (research/notes/15_ext_russia_market.md §9):
# customs gets the carrier's preliminary information and the declarant's copies, nothing from the documents' issuers.
#
# Volume: about 2.4m import declarations a year (FCS released 3.88m declarations in 2025; Central e-customs' mix is 63%
# imports; §5 of the note). One import declaration stands for one filing.
#   filing fee     RUB 3,000 a filing (about USD 35, CargoX's share of an Egyptian filing: USD 31-35), paid by the foreign
#                  supplier, as in Egypt. 80% of import declarations in 2028, the first mandatory year (exemptions and
#                  the switch-over), 95% from 2029 (some imports stay exempt)
#   declarations   Sila in FCS's register of customs representatives (no change of rule needed), filing from its checked
#                  sheet at the bottom of today's open price lists (RUB 12,000 a declaration; RUB 12,000-26,000 quoted, Aug
#                  2026): 0.5% of import declarations in 2028, rising to 8% by 2035
# The EAEU step (the same rule for the Union's other members), banks and government contracts are not in these figures.
YEARS = list(range(2027, 2036))
IMPORT_DECL = 2.4e6
FILING_FEE, DECL_FEE = 3000.0, 12000.0
COVER = {0: .80}                                     # share of import declarations filed through Sila, by year of the mandate; .95 after
DECL = {2028: .005, 2029: .015, 2030: .03, 2031: .04, 2032: .05, 2033: .06, 2034: .07, 2035: .08}
FILING, DECLARING = "Плата за подачу", "Декларирование"


def plan(mandate=2028, decl=DECL):
    out = {FILING: {}, DECLARING: {}}
    for y in YEARS:
        cover = 0.0 if y < mandate else COVER.get(y - mandate, .95)
        out[FILING][y] = IMPORT_DECL * cover * FILING_FEE / 1e9
        out[DECLARING][y] = IMPORT_DECL * decl.get(y, 0.0) * DECL_FEE / 1e9
    return out


def voluntary():
    """no mandate: suppliers file through Sila for a faster release; 1% of imports in 2028, rising to 8%"""
    vol = {2028: .01, 2029: .02, 2030: .03, 2031: .04, 2032: .05, 2033: .06, 2034: .07, 2035: .08}
    out = plan(mandate=2100)
    for y in YEARS:
        out[FILING][y] = IMPORT_DECL * vol.get(y, 0.0) * FILING_FEE / 1e9
    return out


def total(o, y):
    return sum(s[y] for s in o.values())


CASES = {"План": plan(), "Обязательный порядок с 2030 года": plan(mandate=2030),
         "Без обязательного порядка": voluntary(),
         "Только декларирование": {FILING: {y: 0.0 for y in YEARS}, DECLARING: plan()[DECLARING]}}

if __name__ == "__main__":
    for name, o in CASES.items():
        print(name)
        for s, v in o.items():
            print(f"  {s:18}", " ".join(f"{v[y]:5.2f}" for y in YEARS), f"| 2027-35 {sum(v.values()):5.1f}")
        print(f"  {'итого':18}", " ".join(f"{total(o, y):5.2f}" for y in YEARS), f"| 2027-35 {sum(total(o, y) for y in YEARS):5.1f}")
