import csv, re, subprocess, json, os, collections
os.chdir('/home/user/sila-trade')
AUD='fbaa370'
r1=list(csv.DictReader(open('docs/audit/REGISTER.csv'))); r2=list(csv.DictReader(open('docs/audit/2/REGISTER.csv')))
rows=[('1',r['id'],r['severity'],r['title'],r['duplicate_of']) for r in r1]+[('2',r['id'],r['severity'],r['title'],'') for r in r2]
known={i for _,i,*_ in rows}
def expand(text):
    out=set(re.findall(r'\b([A-Z][A-Z0-9]*-[A-Z]?\d{2,3})\b',text))
    for m in re.finditer(r'\b([A-Z][A-Z0-9]*-[A-Z]?)(\d{2,3}) to (?:([A-Z][A-Z0-9]*-[A-Z]?))?(\d{2,3})\b',text):
        pre,a,pre2,b=m.group(1),m.group(2),m.group(3) or m.group(1),m.group(4)
        if pre2!=pre: continue
        w=len(a)
        for k in range(int(a),int(b)+1): out.add(f"{pre}{k:0{w}d}")
    # "AGT-006 to 009" style handled above (pre2 missing)
    return out
def log(rng):
    o=subprocess.run(['git','log','--format=%x1e%h%x1f%ad%x1f%B','--date=short',rng],capture_output=True,text=True).stdout
    return [c.split('\x1f') for c in o.split('\x1e') if c.strip()]
fixc=collections.defaultdict(list)
for h,d,b in log(AUD):
    for i in expand(b) & known: fixc[i].append((h,d,b.splitlines()[0][:80]))
work=collections.defaultdict(list)
for h,d,b in log(f'{AUD}..HEAD'):
    for i in expand(b) & known: work[i].append((h,d))
rem=open('docs/audit/REMAINING.md').read()
def ids_in(t): return expand(t)&known
def sect(t,a,b):
    i=t.index(a); j=t.index(b,i) if b else len(t); return t[i:j]
void_rem=ids_in(sect(rem,'## Void','## Steps'))
owner_items=ids_in(sect(rem,'## For the owner','## Outside the code'))
gates=ids_in(sect(rem,'## Outside the code',None))
steps=sect(rem,'## Steps','## For the owner')
waiting_fawaz={'AGT-010','AGT-021','W1-006','LKW-014'}; waiting_lkw={'LKW-004'}; waiting_site={'PST-008','PST-009'}
settled_nochange={'RUN-011':'REMAINING.md step 3.1 (the owner\'s rule of 31 October)','SCN-009':'REMAINING.md step 3.2 (flagged to the reviewer, not refused)',
  'CR1-002':'REMAINING.md step 3: already fixed (the transfer rule says currency and account)','W1-008':'REMAINING.md step 3: already fixed (`added` has its rule; the guard reads CHECK)'}
left_owner={'WRD-002','WRD-003','WRD-037','WRD-026'}
def stepn(n):
    m=re.search(r'\n%d\. \*\*(.*?)(?=\n\d+\. \*\*|\Z)'%n,steps,re.S); return ids_in(m.group(0)) if m else set()
open_steps={}
for n in (5,6,7,8,9,10,11):
    for i in stepn(n): open_steps.setdefault(i,n)
road=open('docs/audit/ROADMAP.md').read()
cut=ids_in(sect(road,'1. **Cut:**','2. **Later:**')); later=ids_in(sect(road,'2. **Later:**','## 5.'))
odtxt=open('docs/audit/OWNER-DECISIONS.md').read()
def od_for(i):
    for para in re.split(r'\n(?=\d+\. |\| ?OD-|### |## )',odtxt):
        if re.search(re.escape(i)+r'(?!\d)',para):
            m=re.search(r'\bOD-\d+',para); return m.group(0) if m else 'OWNER-DECISIONS.md'
    return None
# proof tests
tests={}
o=subprocess.run(['git','grep','-l','-E','[A-Z][A-Z0-9]*-[A-Z]?[0-9]{2,3}',AUD,'--','server/test','web/tests/e2e-live'],capture_output=True,text=True).stdout.split()
for f in o:
    path=f.split(':',1)[1]
    txt=subprocess.run(['git','show',f.replace(':',':',1)],capture_output=True,text=True).stdout
    for i in expand(txt)&known: tests.setdefault(i,[]).append(path)
REOPEN={'CR2-002':'DT-04','CR11-008':'UI-06'}
MANUAL={'AGT-019':'waiting: on the desks\' switch-on (REMAINING.md step 2.4, R8)','FUN-011':'open: as ACT-006 (the same three commands)','FUN-012':'open: in part ACT-006; renamePersonAt stays (REMAINING.md step 3.4)','WRD-031':'open: no fix found on the audited commit'}
out=[]
for a,i,sev,title,dup in rows:
    st=None
    if dup: st=f'void: duplicate of {dup}'
    elif i in void_rem: st='void: REMAINING.md (the verify page removed, UI-05; or RELEASES.md current)'
    elif i in left_owner: st='settled by the owner: left as it is (8 December)'
    elif i in waiting_fawaz: st="waiting: on Fawaz's texts"
    elif i in waiting_lkw: st='waiting: on U-LKW-03 (the measure forms)'
    elif i in waiting_site: st="waiting: on customs' site, which refuses the build machine"
    elif i in settled_nochange: st='settled without a change: '+settled_nochange[i]
    elif i in work or (i=='FUN-011' and 'ACT-006' in work): st=f'open: fixed on the work branch at {(work.get(i) or work['ACT-006'])[-1][0]} ({(work.get(i) or work['ACT-006'])[-1][1]}), after the audited commit'
    elif i in gates: st='waiting: on launch gates outside the code (REMAINING.md)'
    elif i in owner_items: st='waiting: on the owner (REMAINING.md, "For the owner")'
    elif i in cut: st='settled by the owner: cut (ROADMAP.md section 4, OWNER-ANSWERS.md)'
    elif i in later: st='settled by the owner: later (ROADMAP.md section 4, OWNER-ANSWERS.md)'
    elif i in open_steps: st=f'open: REMAINING.md step {open_steps[i]}'
    elif i in fixc: st=f'fixed: {fixc[i][0][0]} ({fixc[i][0][1]})'
    elif i in REOPEN and REOPEN[i] in fixc: st=f'fixed: {fixc[REOPEN[i]][0][0]} ({fixc[REOPEN[i]][0][1]}), as the second audit\'s {REOPEN[i]}'
    elif i in MANUAL: st=MANUAL[i]
    else:
        od=od_for(i)
        st=f'settled by the owner: {od}' if od else 'open: no fix found on the audited commit'
    out.append({'id':i,'audit':a,'severity':sev,'title':title,'status':st,'proof':'; '.join(sorted(set(tests.get(i,[])))[:3]) or 'none'})
w=csv.DictWriter(open('docs/audit/3/CONSOLIDATED.csv','w',newline=''),fieldnames=['id','audit','severity','title','status','proof'])
w.writeheader(); w.writerows(out)
c=collections.Counter(x['status'].split(':')[0] for x in out); print(c)
print('fixed without proof', sum(1 for x in out if x['status'].startswith('fixed') and x['proof']=='none'))
for x in out:
    if x['status'].startswith('open: no fix'): print(x['id'],x['severity'],x['title'][:70])
