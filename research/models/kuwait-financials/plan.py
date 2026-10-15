# The business plan deck's revenue (brand/deck/build_plan.py, "Modelled revenue"): revenue only, KD m, by stream.
#
# Sila works with documents and technology, so no port or terminal service earns anything here: delivery orders, air cargo
# release, gate appointments and port-community subscriptions are out (the delivery order stays a document in the file),
# and so is the eBL fee (the eBL is a function of the file, not a product). Customs' own desk fee is a government
# contract, which the deck leaves unpriced. What is left, by the plan's steps:
#   platform fees    company plans, premium broker seats, exception fees (m2's Aggressive ramps); banks use Sila free,
#                    so m2's bank verification line is left out
#   filing fee       the mandate (2027): KD 10 a file, CargoX's take in Egypt, paid by the foreign exporter; the broker
#                    who files keeps 10%, and nobody does on the files Sila declares itself. Not charged in full until Sila
#                    also declares: the fee rises month by month through the mandate's first year (half of it on average)
#                    and is charged in full from the next
#   declarations     brokerage optional (2027, with the mandate): Sila declares at the bottom of today's broker fees (KD 30
#                    by sea, KD 15 for air, land and exports; research 09 §2.3), 5% of all declarations in its first year and
#                    10 points more each year to half of them (2032). Filing is automated
#                    from Sila's checked sheet (about 10,000 declarations a declarant a year, some 50 people at full volume)
#   customs system   chosen at the 2030 decision, awarded 2031, live 2034 (research 09 §6.1): Sila runs the national system
#                    and keeps the national fees at the Gulf norm (KD 6 a declaration, KD 2 a permit, KD 4 a manifest) less
#                    the state's 15% and the 2% levy. Running a full core costs about KD 7m a year (research 09 §6.3), so
#                    at these fees it earns its position, not a profit; the operating contract is not priced here.
# Government technology contracts are not in these figures.
import copy
import m2
from m2 import ramp, RY, vol_index

AF = [.04, .14, .28, .42, .55, .66, .75, .82, .88]   # Aggressive file_share
AP = [0, 0, .10, .30, .50, .60, .68, .74, .78]       # Aggressive file_paying
ZERO = ramp([0] * 9)
NO_PORTS = dict(edo_share=ZERO, air_share=ZERO, appt_share=ZERO, subs_share=ZERO, ebl_sila=ZERO, kgac_fee={2031: 0.0}, kgac_fee_after=0.0, W=None)
DECL = [.05, .15, .25, .35, .45, .50, .50, .50, .50]  # share of all declarations Sila files, 2027-35, when it declares from 2027
SYSTEM = {2034: 0.60, 2035: 1.0}                     # the national system live: 60% of 2034, then in full


def no_ports(p):
    q = copy.deepcopy(p)
    q.update(copy.deepcopy(NO_PORTS))
    return q


def mandate_from(p, start, fee=10.0, comm=0.10):
    """customs makes Sila the only pre-arrival channel from `start`: 70%, 90%, then 95% of files, every one paying `fee`"""
    q = no_ports(p)
    k = RY.index(start)
    q["file_share"] = ramp((AF[:k] + [.70, .90] + [.95] * 9)[:9])
    q["file_paying"] = ramp((AP[:k] + [1] * 9)[:9])
    q["p_file"] = fee
    q["broker_comm"] = comm
    return q


def declarations(p, y, share, sea=30.0, other=15.0):
    s = share.get(y, 0.0)
    return 1000 * vol_index(p, y) * s * (p["sea_imp"] * sea + (p["air_imp"] * p["air_brokered"] + p["land_imp"] + p["exp_decl"]) * other)


def customs_system(p, y, live=SYSTEM, decl=6.0, permit=2.0, manifest=4.0, keep=0.83):
    f = live.get(y, 0.0)
    n_decl = p["sea_imp"] + p["air_imp"] * p["air_brokered"] + p["land_imp"] + p["exp_decl"]
    return 1000 * vol_index(p, y) * f * keep * (n_decl * decl + p["permits"] * permit + p["sea_bl"] * manifest)


def fee_ramp(start):
    """share of the full filing fee charged each year: half on average in the mandate's first year, in full after"""
    return {y: (0.0 if y < start else 0.5 if y == start else 1.0) for y in RY}


def streams(p, decl_share=None, system=False, ramp_fee=None):
    """revenue by stream and year (KD)"""
    o = m2.run(p)
    R = o["R"]
    out = {k: {} for k in ("Platform fees", "Filing fee", "Declarations", "Customs system")}
    for y in RY:
        ds = decl_share.get(y, 0.0) if decl_share else 0.0
        out["Platform fees"][y] = sum(R[k][y] for k in ("S1 Premium broker seats", "S1 Company plans", "S1 Exception fees"))
        gross = R["S2 Importer file fee (net of broker share)"][y] / (1 - p["broker_comm"]) if p["broker_comm"] < 1 else 0.0
        out["Filing fee"][y] = gross * (1 - p["broker_comm"] * (1 - ds)) * (ramp_fee.get(y, 1.0) if ramp_fee else 1.0)
        out["Declarations"][y] = declarations(p, y, decl_share) if decl_share else 0.0
        out["Customs system"][y] = customs_system(p, y) if system else 0.0
    return out


def shift(vals, years):
    return ramp(([0] * years + vals)[:9])


CASES = {
    "The plan": (mandate_from(m2.AGGR, 2027), ramp(DECL), True, fee_ramp(2027)),
    "Mandate in 2030": (mandate_from(m2.AGGR, 2030), shift(DECL, 3), True, fee_ramp(2030)),
    "Accredited, no mandate": (no_ports(m2.AGGR), None, False, None),
    "A customs pilot": (no_ports(m2.BASE), None, False, None),
    "No government decision": (no_ports(m2.CONS), None, False, None),
}

if __name__ == "__main__":
    for name, (p, ds, sysm, fr) in CASES.items():
        s = streams(p, ds, sysm, fr)
        tot = {y: sum(s[k][y] for k in s) for y in RY}
        print(f"{name:24s}", " ".join(f"{tot[y] / 1e6:5.2f}" for y in RY), f"| 2027-35 {sum(tot.values()) / 1e6:.1f}")
        if name == "The plan":
            for k in s:
                print(f"  {k:22s}", " ".join(f"{s[k][y] / 1e6:5.2f}" for y in RY), f"| {sum(s[k].values()) / 1e6:.1f}")
