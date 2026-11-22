# The Saudi business plan's revenue (brand/deck/build_plan_sa.py, "Revenue forecast"): revenue only, SAR m, by stream,
# in 2026 prices (no indexation), import declarations held flat at 2025's level.
#
# The plan is the Russian plan's (research/models/russia-financials/plan.py) on Saudi figures
# (research/notes/16_ext_saudi_market.md): from 2027 the documents behind every company import declaration reach FASAH
# through Sila before the goods arrive, by a ZATCA decision on the model of its own advance cargo information rule at the
# seaports (29 Oct 2025). The importer pays, in riyals (the owner for Russia, 10 Nov: the importer pays, no "free").
# Sila also declares, through a Saudi company licensed by ZATCA as a customs broker.
#
# Every figure is volume x share x price, by year. The check is mandatory from the start; the one figure that grows is
# the share of import declarations Sila files itself (the Russian plan's shares, owner, 10 Nov).
#   import declarations  6.18m in 2025 (ZATCA annual report 2025, "ZATCA in numbers"); one import declaration stands for
#                        one shipment checked.
#   check fee            SAR 130 a shipment (about USD 35, CargoX's share of an Egyptian filing: USD 31-35, the Russian
#                        plan's rule), paid by the importer on every import declaration from 2027.
#   declarations         SAR 300 a declaration, the bottom of the open price guides (SAR 300-800 a commercial shipment):
#                        2% of import declarations in 2027, 8% in 2030, 15.5% in 2035: half the Russian plan's shares,
#                        since Saudi companies may file their own declarations on FASAH and brokers are cheap (owner,
#                        22 Nov).
# The banks and the imports of other countries are not in these figures.
YEARS = list(range(2027, 2036))
IMPORT_DECL = 6.18e6
CHECK_FEE, DECL_FEE = 130.0, 300.0
DECL = {2027: .02, 2028: .04, 2029: .06, 2030: .08, 2031: .11, 2032: .125, 2033: .135, 2034: .145, 2035: .155}
CHECK, DECLARING = "Pre-arrival check", "Declarations"


def plan():
    return {CHECK: {y: IMPORT_DECL * CHECK_FEE / 1e6 for y in YEARS},
            DECLARING: {y: IMPORT_DECL * DECL[y] * DECL_FEE / 1e6 for y in YEARS}}


def total(o, y):
    return sum(v[y] for v in o.values())


if __name__ == "__main__":
    o = plan()
    for s, v in o.items():
        print(f"  {s:20}", " ".join(f"{v[y]:6.0f}" for y in YEARS), f"| 2027-35 {sum(v.values()):6.0f}")
    print(f"  {'total':20}", " ".join(f"{total(o, y):6.0f}" for y in YEARS), f"| 2027-35 {sum(total(o, y) for y in YEARS):6.0f}")
