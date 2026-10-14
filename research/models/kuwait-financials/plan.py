# The business plan deck's revenue lines (brand/deck/build_plan.py, "Modelled revenue"): revenue only, KD m.
# The plan's mandate starts in 2028 (the deck's roadmap); sens2.mandate() starts it in 2031. Same phase-in, same fee.
import copy
import m2
from m2 import ramp, RY

AF = [.04, .14, .28, .42, .55, .66, .75, .82, .88]   # AGGR file_share
AP = [0, 0, .10, .30, .50, .60, .68, .74, .78]       # AGGR file_paying


def mandate_from(p, start, fee=10.0, comm=0.10):
    """KGAC makes the pre-arrival pack compulsory from `start`: 70%, 90%, then 95% of files, every one paying `fee`"""
    q = copy.deepcopy(p)
    k = RY.index(start)
    q["file_share"] = ramp((AF[:k] + [.70, .90] + [.95] * 9)[:9])
    q["file_paying"] = ramp((AP[:k] + [1] * 9)[:9])
    q["p_file"] = fee
    q["broker_comm"] = comm
    return q


CASES = {"The plan": mandate_from(m2.AGGR, 2028), "Mandate in 2031": mandate_from(m2.AGGR, 2031),
         "Accredited, no mandate": m2.AGGR, "A customs pilot": m2.BASE, "No government decision": m2.CONS}

if __name__ == "__main__":
    for name, p in CASES.items():
        o = m2.run(p)
        print(f"{name:24s}", " ".join(f"{o['rev'][y] / 1e6:5.2f}" for y in RY), f"| 2027-35 {sum(o['rev'][y] for y in RY) / 1e6:.1f}")
