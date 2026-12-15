# The Bahrain business plan's revenue (brand/deck/build_plan_bh.py, "Modelled revenue"): revenue only, BD m, by stream.
#
# The Kuwait plan's approach, adjusted to Bahrain (owner, 15 Dec 2026: "literally identical approach to Kuwait"): value
# first, then a customs decision makes Sila the mandatory pre-arrival system for imports from 2027, and Sila files
# declarations itself. Three changes, each the owner's: the Bahraini importer pays the filing fee, in dinars (not the
# foreign exporter); the streams are the filing fee and the declarations only (delivery orders and electronic bills of
# lading are free functions of the file); and no customs-system stream (Bahrain contracted OFOQ2 in 2021: there is no
# contract ending to bid for).
#   import files    about 200k a year (normal year 2024-25): Bahrain's imports (BD 5.9bn in 2024, iGA) at Kuwait's value
#                   per import file (KD 11.7bn for about 490k files, research 09 §2.2); about a third of OFOQ's 1,700
#                   declarations a day of every kind (Webb Fontaine). Customs publishes no count by type.
#   filing fee      BD 12 a file (about USD 32, CargoX's take in Egypt: USD 31-35; the Kuwait plan's KD 10), paid by the
#                   importer on every import filed through Sila. Not on GCC-origin imports, whose data reaches customs
#                   through the GCC links (the Kuwait plan leaves out GCC-origin land files): about 20% of imports (UAE
#                   13%, Saudi Arabia 7%, iGA Q1 2026). The mandate's ramp is the Kuwait plan's: 70% of files in its
#                   first year, 90% in the second, then 95%; the fee rises through the first year (half on average) and
#                   is charged in full from the next. The clearing agent who files keeps 10%; nobody does on the files
#                   Sila declares itself.
#   declarations    Sila, licensed as a clearing agent (Resolution 1 of 2020), declares 5% of import declarations in its
#                   first year and half from 2028 (the Kuwait plan's shares), at BD 20 a declaration: the one published
#                   clearance fee (DHL Bahrain, BD 19.35-20 a shipment). Exports are left out: no count is published.
#   volume          the Kuwait plan's case: 0.90 of a normal year in 2027 (Hormuz), 1.00 in 2028, then +3% a year.
# The other government contracts are not in these figures.
RY = list(range(2027, 2036))
IMPORT_FILES = 200e3
GCC_SHARE = 0.20
FILE_FEE, DECL_FEE, AGENT_KEEPS = 12.0, 20.0, 0.10
VI = {2027: 0.90, 2028: 1.00}
GROWTH = 0.03
MANDATE_SHARE = [.70, .90] + [.95] * 9
DECL_SHARE = [.05] + [.50] * 8
# without a mandate: the Saudi plan's declaration shares (half the Russian curve; owner, 22 Nov)
NO_MANDATE_DECL = [.02, .04, .06, .08, .11, .125, .135, .145, .155]


def vol(y):
    return VI.get(y, VI[2028] * (1 + GROWTH) ** (y - 2028))


def streams(start=2027, decl=True, mandate=True, decl_curve=None):
    k = RY.index(start) if start in RY else len(RY)
    share = {y: (0.0 if i < k else MANDATE_SHARE[i - k]) for i, y in enumerate(RY)} if mandate else {y: 0.0 for y in RY}
    ramp = {y: (0.0 if i < k else 0.5 if i == k else 1.0) for i, y in enumerate(RY)}
    curve = decl_curve or DECL_SHARE
    ds = {y: (0.0 if i < k else curve[i - k]) for i, y in enumerate(RY)} if decl else {y: 0.0 for y in RY}
    out = {"Filing fee": {}, "Declarations": {}}
    for y in RY:
        eligible = IMPORT_FILES * (1 - GCC_SHARE) * vol(y) * share[y]
        out["Filing fee"][y] = eligible * FILE_FEE * ramp[y] * (1 - AGENT_KEEPS * (1 - ds[y])) / 1e6 if mandate else 0.0
        out["Declarations"][y] = IMPORT_FILES * vol(y) * ds[y] * DECL_FEE / 1e6
    return out


CASES = {
    "The plan": streams(),
    "Mandate in 2030": streams(2030),
    "No mandate, Sila declares": streams(mandate=False, decl_curve=NO_MANDATE_DECL),
    "No government decision": streams(decl=False, mandate=False),
}

if __name__ == "__main__":
    print(f"  worth today: filing fee BD {IMPORT_FILES * (1 - GCC_SHARE) * 11.7 / 1e6:.2f}-{IMPORT_FILES * (1 - GCC_SHARE) * 13.2 / 1e6:.2f}m at USD 31-35;"
          f" clearing fees on imports BD {IMPORT_FILES * DECL_FEE / 1e6:.1f}m")
    for name, s in CASES.items():
        tot = {y: sum(s[k][y] for k in s) for y in RY}
        print(f"{name:26s}", " ".join(f"{tot[y]:5.2f}" for y in RY), f"| 2027-35 {sum(tot.values()):5.1f}")
        if name == "The plan":
            for k in s:
                print(f"  {k:24s}", " ".join(f"{s[k][y]:5.2f}" for y in RY), f"| {sum(s[k].values()):5.1f}")
