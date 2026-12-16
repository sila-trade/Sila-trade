# The Bahrain business plan's revenue (brand/deck/build_plan_bh.py, "Revenue grows"): revenue only, BD m, by stream.
#
# The Kuwait plan's approach, adjusted to Bahrain (owner, 15 Dec 2026). The owner's terms: a customs decision makes Sila
# the mandatory pre-arrival system for imports from 2027; the Bahraini importer pays, from launch (owner, 16 Dec 2026:
# "we don't operate free, importers pay"), so there is no free period and no phase-in of the fee; the streams are the
# filing fee and the declarations only (delivery orders and electronic bills of lading are free functions of the file);
# no customs-system stream (Bahrain contracted OFOQ2 in 2021).
#   import files    about 200k a year (normal year 2024-25), estimated from the value of Bahrain's imports (BD 5.9bn in
#                   2024, iGA); about a third of OFOQ's 1,700 declarations a day of every kind (Webb Fontaine). Customs
#                   publishes no count by kind.
#   filing fee      BD 12 a file (about USD 32, CargoX's take in Egypt: USD 31-35), paid by the importer to Sila on every
#                   import from 2027, as the mandate requires; GCC-origin shipments included (owner, 16 Dec 2026: "any
#                   shipment is charged").
#   declarations    Sila, licensed as a clearing agent (Resolution 1 of 2020), declares 5% of import declarations in 2027
#                   and half from 2028 (the Kuwait plan's shares), at BD 20 a declaration: the one published clearance fee
#                   (DHL Bahrain, BD 19.35-20 a shipment). Exports are left out: no count is published.
#   volume          0.90 of a normal year in 2027, 1.00 in 2028, then +3% a year (the Kuwait plan's case).
# The other government contracts are not in these figures.
RY = list(range(2027, 2036))
IMPORT_FILES = 200e3
FILE_FEE, DECL_FEE = 12.0, 20.0
VI = {2027: 0.90, 2028: 1.00}
GROWTH = 0.03
DECL_SHARE = [.05] + [.50] * 8


def vol(y):
    return VI.get(y, VI[2028] * (1 + GROWTH) ** (y - 2028))


def plan():
    return {"Filing fee": {y: IMPORT_FILES * vol(y) * FILE_FEE / 1e6 for y in RY},
            "Declarations": {y: IMPORT_FILES * vol(y) * DECL_SHARE[i] * DECL_FEE / 1e6 for i, y in enumerate(RY)}}


if __name__ == "__main__":
    s = plan()
    tot = {y: sum(s[k][y] for k in s) for y in RY}
    for k in s:
        print(f"  {k:14s}", " ".join(f"{s[k][y]:5.2f}" for y in RY), f"| {sum(s[k].values()):6.3f}")
    print(f"  {'total':14s}", " ".join(f"{tot[y]:5.2f}" for y in RY), f"| {sum(tot.values()):6.3f}")
    print(f"  growth from 2028: {((tot[2035] / tot[2028]) ** (1 / 7) - 1) * 100:.1f}% a year")
