# The UAE business plan's revenue (brand/deck/build_plan_ae.py, "Revenue grows"): revenue only, AED m, by stream.
#
# The scope agreed with the owner (docs/uae/SCOPE.md, 24-25 Dec 2026): whoever opens a shipment file pays one fee per
# file, whatever the flow (import, bonded transfer, re-export, free-zone move); the forwarder pays for each pre-loading
# filing (NAIC MPCI) Sila makes as an accredited provider, a little below the carriers' charges; customs and the
# agencies are free. No mandate is assumed: the files come to Sila by adoption.
#   shipment files  about 8.0m commercial shipment files a year in a normal year (2025), in a range of 6-10m, parcels
#                   excluded (docs/uae/research/sizing.md §6: Dubai's commercial declarations, MOFA's attested invoices
#                   and chamber certificates, and the modes cross-checked).
#   file fee        AED 100 a file (the owner's proposal, to confirm): about 7-9% of the AED 1,130-1,420 of document
#                   and admin fees already paid on one Jebel Ali FCL import (sizing.md §5.3).
#   MPCI filings    about 2.0m house bills a year filed by forwarders and NVOCCs (1.5-2.5m; sizing.md §6.4), at
#                   US$15 (AED 55) a filing, below the carriers' US$17-35.
#   volume          0.90 of a normal year in 2027 (the strait still restricted), 1.00 in 2028, then +4% a year.
#   adoption        the share of all shipment files opened in Sila, and of forwarders' MPCI filings made through it,
#                   rising as below (assumptions, not data).
RY = list(range(2027, 2036))
FILES = 8.0e6
FILE_FEE = 100.0
HOUSE_BILLS = 2.0e6
MPCI_FEE = 15 * 3.6725
VI = {2027: 0.90, 2028: 1.00}
GROWTH = 0.04
FILE_SHARE = [.01, .03, .06, .09, .12, .15, .18, .21, .24]
MPCI_SHARE = [.02, .06, .10, .14, .18, .21, .24, .27, .30]


def vol(y):
    return VI.get(y, VI[2028] * (1 + GROWTH) ** (y - 2028))


def plan():
    return {"Shipment files": {y: FILES * vol(y) * FILE_SHARE[i] * FILE_FEE / 1e6 for i, y in enumerate(RY)},
            "Pre-loading filings": {y: HOUSE_BILLS * vol(y) * MPCI_SHARE[i] * MPCI_FEE / 1e6 for i, y in enumerate(RY)}}


def files(y):
    i = RY.index(y)
    return FILES * vol(y) * FILE_SHARE[i]


if __name__ == "__main__":
    s = plan()
    tot = {y: sum(s[k][y] for k in s) for y in RY}
    for k in s:
        print(f"  {k:20s}", " ".join(f"{s[k][y]:6.1f}" for y in RY), f"| {sum(s[k].values()):7.1f}")
    print(f"  {'total':20s}", " ".join(f"{tot[y]:6.1f}" for y in RY), f"| {sum(tot.values()):7.1f}")
    print("  files in Sila, m   ", " ".join(f"{files(y) / 1e6:6.2f}" for y in RY))
    print(f"  full capture: files AED {FILES * FILE_FEE / 1e6:.0f}m, MPCI AED {HOUSE_BILLS * MPCI_FEE / 1e6:.0f}m a year")
    print(f"  growth 2028-2035: {((tot[2035] / tot[2028]) ** (1 / 7) - 1) * 100:.1f}% a year")
