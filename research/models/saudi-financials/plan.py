# Sila for Saudi Arabia, the economics (brand/deck/build_plan_sa.py, "Revenue"): revenue only, SAR m a year, in 2026
# prices, on ZATCA's 6.18m import declarations of 2025.
#
# The deck leaves the business model out (owner, 22 Nov): no operator, no mandate, no adoption path. It shows what Sila
# charges and what that earns, as plain arithmetic: for each 1% of import declarations, and at chosen shares of them.
#   import declarations  6.18m in 2025 (ZATCA annual report 2025, "ZATCA in numbers"); one import declaration stands for
#                        one shipment.
#   check fee            SAR 130 a shipment (about USD 35, CargoX's share of an Egyptian filing: USD 31-35, the Russian
#                        plan's rule).
#   declaration fee      SAR 300 a declaration, the bottom of the open price guides (SAR 300-800 a commercial shipment).
#   growth               the share of import declarations by year, 2% in 2027 to 15.5% in 2035 (half the Russian plan's
#                        declaration shares; owner, 22 Nov), each shipment paying both fees; volumes held flat.
# Exports, banks and the imports of other countries are not in these figures.
IMPORT_DECL = 6.18e6
CHECK_FEE, DECL_FEE = 130.0, 300.0
SHARES = (.01, .10, .25, .50, 1.0)
YEARS = list(range(2027, 2036))
SHARE_BY_YEAR = dict(zip(YEARS, (.02, .04, .06, .08, .11, .125, .135, .145, .155)))


def revenue(share):
    """SAR m a year at a share of import declarations: (checks, declarations)"""
    n = IMPORT_DECL * share
    return n * CHECK_FEE / 1e6, n * DECL_FEE / 1e6


if __name__ == "__main__":
    print(f"  {'share':>6} {'shipments':>11} {'checks':>8} {'decl':>8} {'together':>9}")
    for sh in SHARES:
        c, d = revenue(sh)
        print(f"  {sh * 100:5g}% {IMPORT_DECL * sh:11,.0f} {c:8.1f} {d:8.1f} {c + d:9.1f}")
    tot = {y: sum(revenue(SHARE_BY_YEAR[y])) for y in YEARS}
    print("\n  " + " ".join(f"{y:>6}" for y in YEARS))
    print("  " + " ".join(f"{tot[y]:6.0f}" for y in YEARS), f"| 2027-35 {sum(tot.values()):6.0f}",
          f"| growth {((tot[2035] / tot[2027]) ** (1 / 8) - 1) * 100:.0f}% a year")
