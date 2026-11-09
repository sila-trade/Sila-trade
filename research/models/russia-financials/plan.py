# The Russian business plan's revenue (brand/deck/build_plan_ru.py, "Расчётная выручка"): revenue only, RUB bn, by stream,
# in 2026 prices (no indexation), import volume held flat at 2025's level.
#
# Volume: about 2.4m import declarations a year (FCS released 3.88m declarations in 2025; Central e-customs' mix is 63%
# imports; research/notes/15_ext_russia_market.md §5). Everyone in Russia uses Sila free until the step that charges.
#   operator fee   documents behind an import declaration go through accredited operators (the plan's third step, as
#                  transport documents have gone through ГИС ЭПД's accredited operators since 1 Sep 2026): from 2029, 70%,
#                  90%, then 95% of files through some operator; Sila is one of several operators and carries a growing share
#                  of them. RUB 1,000 a file, paid by the importer (under the lowest customs fee of 2026, RUB 1,231); half
#                  of it on average in the first year
#   declarations   Sila in FCS's register of customs representatives (no change of rule needed), filing from its checked
#                  sheet at the bottom of today's open price lists (RUB 12,000 a declaration; RUB 12,000-26,000 quoted, Aug
#                  2026): 0.5% of import declarations in 2028, rising to 8% by 2035
# Banks (currency control, letters of credit) and government contracts are not in these figures.
YEARS = list(range(2027, 2036))
IMPORT_DECL = 2.4e6
FILE_FEE, DECL_FEE = 1000.0, 12000.0
COVER = {2029: .70, 2030: .90}                       # files through any operator, once mandatory; .95 after
SILA_OP = {2029: .20, 2030: .25, 2031: .28, 2032: .30, 2033: .32, 2034: .34, 2035: .35}   # Sila's share of them
DECL = {2028: .005, 2029: .015, 2030: .03, 2031: .04, 2032: .05, 2033: .06, 2034: .07, 2035: .08}


def plan(mandate=2029, decl=DECL):
    shift = mandate - 2029
    out = {"Плата оператора": {}, "Декларирование": {}}
    for y in YEARS:
        k = y - shift
        cover = 0.0 if y < mandate else COVER.get(k, .95)
        op = IMPORT_DECL * cover * SILA_OP.get(k, 0.0) * FILE_FEE * (0.5 if y == mandate else 1.0)
        out["Плата оператора"][y] = op / 1e9
        out["Декларирование"][y] = IMPORT_DECL * decl.get(y, 0.0) * DECL_FEE / 1e9
    return out


def voluntary():
    """no mandate: importers choose an operator for its faster release; Sila carries 2-8% of files, paid"""
    vol = {2028: .01, 2029: .02, 2030: .03, 2031: .04, 2032: .05, 2033: .06, 2034: .07, 2035: .08}
    out = plan(mandate=2100)
    for y in YEARS:
        out["Плата оператора"][y] = IMPORT_DECL * vol.get(y, 0.0) * FILE_FEE / 1e9
    return out


def total(o, y):
    return sum(s[y] for s in o.values())


CASES = {"План": plan(), "Обязательный канал в 2031": plan(mandate=2031),
         "Без обязательного канала": voluntary(),
         "Только декларирование": {"Плата оператора": {y: 0.0 for y in YEARS}, "Декларирование": plan()["Декларирование"]}}

if __name__ == "__main__":
    for name, o in CASES.items():
        print(name)
        for s, v in o.items():
            print(f"  {s:18}", " ".join(f"{v[y]:5.2f}" for y in YEARS), f"| 2027-35 {sum(v.values()):5.1f}")
        print(f"  {'итого':18}", " ".join(f"{total(o, y):5.2f}" for y in YEARS), f"| 2027-35 {sum(total(o, y) for y in YEARS):5.1f}")
