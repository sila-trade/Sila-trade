# The Qatar business plan's revenue (brand/deck/build_plan_qa.py, "Revenue grows"): revenue only, QAR m, by stream.
#
# The Bahrain plan's approach (research/models/bahrain-financials/plan.py), applied to Qatar (owner, 16 Dec 2026: "Build
# the Qatar deck like Bahrain's"): a customs decision makes Sila the mandatory pre-arrival system for imports from 2027;
# the Qatari importer pays, from launch; the streams are the filing fee and the declarations only.
#   import files    about 480k a year (estimate), from customs' own count of finalised declarations by port, 2025
#                   (General Authority of Customs, open data): sea ports 200,363 of every kind, less exports (about 185k);
#                   Abu Samra 234,431, less transit (27,964 of every port) and exports (about 170k); air: the formal
#                   commercial share of the air cargo office's 2,696,467 declarations, most of them courier entries
#                   (about 125k; assumed, 100-150k). Courier and postal parcels are left out. Value: QAR 138.5bn of
#                   imports in 2025 (National Planning Council), 95% of it in commercial files, so the average file is
#                   about QAR 274,000.
#   filing fee      0.2% of each shipment's customs value, at least QAR 50 and at most QAR 300 (Bahrain's BD 5 to 30),
#                   paid by the importer on every import from 2027. Shipment values spread log-normally around the
#                   average file, sigma 1.8 (the Bahrain plan's), so the average fee is about QAR 155.
#   declarations    Sila, licensed as a clearance company, declares 5% of import declarations in 2027 and half from 2028,
#                   at QAR 193 a declaration: the published clearance fee (DHL Express Qatar, rate guide 2026).
#   volume          0.90 of a normal year in 2027, 1.00 in 2028, then +3% a year, on the 2025 base (before the 2026
#                   disruption of shipping through Hormuz).
RY = list(range(2027, 2036))
IMPORT_FILES = 480e3
RATE, FLOOR, CAP, SIGMA = 0.002, 50.0, 300.0, 1.8
DECL_FEE = 193.0
IMPORTS_QAR = 138.5e9 * 0.95
VI = {2027: 0.90, 2028: 1.00}
GROWTH = 0.03
DECL_SHARE = [.05] + [.50] * 8


def avg_fee(rate=RATE, floor=FLOOR, cap=CAP, sigma=SIGMA):
    """E[min(max(rate x V, floor), cap)] for a log-normal shipment value V with the average file as its mean"""
    from math import erf, log, sqrt
    phi = lambda z: 0.5 * (1 + erf(z / sqrt(2)))
    mean = IMPORTS_QAR / IMPORT_FILES
    mu = log(mean) - sigma ** 2 / 2
    a, b = log(floor / rate), log(cap / rate)
    part = mean * (phi((b - mu - sigma ** 2) / sigma) - phi((a - mu - sigma ** 2) / sigma))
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
        print(f"  {k:14s}", " ".join(f"{s[k][y]:6.1f}" for y in RY), f"| {sum(s[k].values()):7.1f}")
    print(f"  {'total':14s}", " ".join(f"{tot[y]:6.1f}" for y in RY), f"| {sum(tot.values()):7.1f}")
    print(f"  average filing fee QAR {avg_fee():.1f} (sigma 1.5: {avg_fee(sigma=1.5):.1f}, 2.1: {avg_fee(sigma=2.1):.1f})")
