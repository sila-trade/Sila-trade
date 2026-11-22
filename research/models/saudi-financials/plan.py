# Sila for Saudi Arabia, the economics (brand/deck/build_plan_sa.py, "Revenue"): revenue only, SAR m a year, in 2026
# prices, on ZATCA's 6.18m import declarations of 2025, held flat.
#
# The deck leaves the business model out (owner, 22 Nov): no operator, no mandate. Two streams, each with its own share
# of import declarations; nothing assumes that a shipment checked in Sila is also declared by Sila, or the reverse
# (owner, 22 Nov).
#   import declarations  6.18m in 2025 (ZATCA annual report 2025, "ZATCA in numbers"); one import declaration stands for
#                        one shipment.
#   check                SAR 130 a shipment (about USD 35, CargoX's share of an Egyptian filing: USD 31-35, the Russian
#                        plan's rule). Share checked: the Russian plan's declaration shares, 4% in 2027 to 31% in 2035
#                        (owner, 22 Nov).
#   declaration          SAR 300 a declaration, the bottom of the open price guides (SAR 300-800 a commercial shipment).
#                        Share filed: half the Russian plan's declaration shares, 2% in 2027 to 15.5% in 2035 (owner,
#                        22 Nov: companies may file their own declarations).
# Exports, banks and the imports of other countries are not in these figures.
IMPORT_DECL = 6.18e6
CHECK_FEE, DECL_FEE = 130.0, 300.0
YEARS = list(range(2027, 2036))
CHECKED = dict(zip(YEARS, (.04, .08, .12, .16, .22, .25, .27, .29, .31)))
DECLARED = dict(zip(YEARS, (.02, .04, .06, .08, .11, .125, .135, .145, .155)))


def plan():
    return {"Checks": {y: IMPORT_DECL * CHECKED[y] * CHECK_FEE / 1e6 for y in YEARS},
            "Declarations": {y: IMPORT_DECL * DECLARED[y] * DECL_FEE / 1e6 for y in YEARS}}


if __name__ == "__main__":
    print(f"  per 1% of import declarations: checks {IMPORT_DECL * .01 * CHECK_FEE / 1e6:.1f}, declarations {IMPORT_DECL * .01 * DECL_FEE / 1e6:.1f}")
    o = plan()
    tot = {y: sum(v[y] for v in o.values()) for y in YEARS}
    print("  " + " " * 13 + " ".join(f"{y:>6}" for y in YEARS))
    for name, v in o.items():
        print(f"  {name:13}" + " ".join(f"{v[y]:6.0f}" for y in YEARS), f"| 2027-35 {sum(v.values()):6.0f}")
    print(f"  {'total':13}" + " ".join(f"{tot[y]:6.0f}" for y in YEARS), f"| 2027-35 {sum(tot.values()):6.0f}",
          f"| growth {((tot[2035] / tot[2027]) ** (1 / 8) - 1) * 100:.0f}% a year")
