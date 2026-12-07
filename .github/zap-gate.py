"""The release run's ZAP gate (audit SEC-A015): every alert listed by risk; a high-risk one fails the run unless the
accepted list names its plugin id with the reason it stands."""
import json, sys

report, accepted_path = sys.argv[1], sys.argv[2]
alerts = [a for s in json.load(open(report))["site"] for a in s["alerts"]]
accepted = {}
for line in open(accepted_path, encoding="utf-8"):
    line = line.split("#", 1)[0].strip()
    if line:
        pid, _, why = line.partition(" ")
        accepted[pid] = why.strip()
print(f"ZAP baseline: {len(alerts)} alert types")
for a in sorted(alerts, key=lambda x: -int(x["riskcode"])):
    print(f"  {a['riskdesc']}: {a['name']} (plugin {a['pluginid']}){' accepted: ' + accepted[a['pluginid']] if a['pluginid'] in accepted else ''}")
high = [a for a in alerts if int(a["riskcode"]) >= 3 and a["pluginid"] not in accepted]
if high:
    print(f"{len(high)} high-risk alert type(s) not accepted: fix them, or name them in {accepted_path} with why")
    sys.exit(1)
