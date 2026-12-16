# The Bahrain business plan's revenue (brand/deck/build_plan_bh.py, "Revenue grows"): revenue only, BD m, by stream.
#
# The Kuwait plan's approach, adjusted to Bahrain (owner, 15 Dec 2026). The owner's terms: a customs decision makes Sila
# the mandatory pre-arrival system for imports from 2027; the Bahraini importer pays, from launch (owner, 16 Dec 2026:
# "we don't operate free, importers pay"), so there is no free period and no phase-in of the fee; the streams are the
# filing fee and the declarations only (delivery orders and electronic bills of lading are free functions of the file);
# no customs-system stream (Bahrain contracted OFOQ2 in 2021).
#   import files    about 320k a year (owner, 16 Dec 2026), triangulated from the official 2024 volumes, as the Kuwait plan's
#                   were (customs publishes no count of import declarations): sea 202,292 import TEU at Khalifa Bin Salman
#                   Port at 1.6 TEU a box and 1.5 boxes a file (about 84k), cars and general cargo (about 10k), air 151,205
#                   tonnes of imports at the Kuwait plan's 1.32 declarations a tonne, 55% brokered (about 110k), land about
#                   180k trucks a year over the causeway, two thirds laden (about 120k) (data.gov.bh; ZATCA's truck count).
#                   About half of OFOQ's 1,700 declarations a day of every kind (Webb Fontaine). Value: BD 5.9bn of non-oil
#                   imports in 2024 (iGA), so the average shipment is about BD 18,400.
#   filing fee      0.2% of each shipment's customs value, at least BD 5 and at most BD 30 (owner, 16 Dec 2026: "option 2"),
#                   paid by the importer to Sila on every import from 2027, as the mandate requires; GCC-origin shipments
#                   included (owner, 16 Dec 2026: "any shipment is charged"). Bahrain publishes no breakdown of shipments by
#                   value, so the average fee is estimated: shipment values spread log-normally around the average shipment
#                   (BD 5.9bn of non-oil imports over 320k files, about BD 18,400), with sigma 1.8, the middle of the 1.5-2.1 tested.
#   declarations    Sila, licensed as a clearing agent (Resolution 1 of 2020), declares 5% of import declarations in 2027
#                   and half from 2028 (the Kuwait plan's shares), at BD 20 a declaration: the one published clearance fee
#                   (DHL Bahrain, BD 19.35-20 a shipment). Exports are left out: no count is published.
#   volume          0.90 of a normal year in 2027, 1.00 in 2028, then +3% a year (the Kuwait plan's case).
# The other government contracts are not in these figures.
RY = list(range(2027, 2036))
IMPORT_FILES = 320e3
RATE, FLOOR, CAP, SIGMA = 0.002, 5.0, 30.0, 1.8
DECL_FEE = 20.0
IMPORTS_BD = 5.9e9
VI = {2027: 0.90, 2028: 1.00}
GROWTH = 0.03
DECL_SHARE = [.05] + [.50] * 8


def avg_fee(rate=RATE, floor=FLOOR, cap=CAP, sigma=SIGMA):
    """E[min(max(rate x V, floor), cap)] for a log-normal shipment value V with the average shipment as its mean"""
    from math import erf, exp, log, sqrt
    phi = lambda z: 0.5 * (1 + erf(z / sqrt(2)))
    mean = IMPORTS_BD / IMPORT_FILES
    mu = log(mean) - sigma ** 2 / 2
    a, b = log(floor / rate), log(cap / rate)
    part = mean * (phi((b - mu - sigma ** 2) / sigma) - phi((a - mu - sigma ** 2) / sigma))   # E[V; floor/rate < V < cap/rate]
    return floor * phi((a - mu) / sigma) + cap * (1 - phi((b - mu) / sigma)) + rate * part


def vol(y):
    return VI.get(y, VI[2028] * (1 + GROWTH) ** (y - 2028))


def plan():
    return {"Filing fee": {y: IMPORT_FILES * vol(y) * avg_fee() / 1e6 for y in RY},
            "Declarations": {y: IMPORT_FILES * vol(y) * DECL_SHARE[i] * DECL_FEE / 1e6 for i, y in enumerate(RY)}}


if __name__ == "__main__":
    s = plan()
    tot = {y: sum(s[k][y] for k in s) for y in RY}
    for k in s:
        print(f"  {k:14s}", " ".join(f"{s[k][y]:5.2f}" for y in RY), f"| {sum(s[k].values()):6.3f}")
    print(f"  {'total':14s}", " ".join(f"{tot[y]:5.2f}" for y in RY), f"| {sum(tot.values()):6.3f}")
    print(f"  average filing fee BD {avg_fee():.2f} (sigma 1.5: {avg_fee(sigma=1.5):.2f}, 2.1: {avg_fee(sigma=2.1):.2f})")
    print(f"  growth from 2028: {((tot[2035] / tot[2028]) ** (1 / 7) - 1) * 100:.1f}% a year")
