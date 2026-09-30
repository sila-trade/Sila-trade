#!/usr/bin/env python3
"""Generate a full-fidelity markdown dump of CargoX's public OpenAPI specs.

Usage: python3 gen_openapi_dump.py [out.md]
Specs dumped (in corpus/api/):
  A. openapi_integrations.json      - "CargoX Platform API" v3 integrations (drf-spectacular, OAS 3.0.3)
  B. openapi_integrators_ninja.json - "CargoX Integrations API" /api/integrators/* (django-ninja, OAS 3.1.0)
  C. openapi_bdt_ninja.json         - "CargoX blockchain document transfer API" /api/bdt/* (django-ninja, OAS 3.1.0)
For each: security schemes, operation index, per-operation detail, per-schema field tables with every
constraint and every enum value (with label when the generator emitted one), plus reverse references.
"""
import json, sys, re, collections, os

BASE = '/home/user/CargoX/research/corpus/api/'
SPECS = [
    ('A', 'openapi_integrations.json', 'https://cargox.digital/open-api-schema/integrations/latest/ (Swagger UI: /open-api-schema/swagger/integrations/, Redoc: /open-api-schema/redoc/integrations/)'),
    ('B', 'openapi_integrators_ninja.json', 'https://cargox.digital/api/integrators/openapi.json (Swagger UI: /api/integrators/docs)'),
    ('C', 'openapi_bdt_ninja.json', 'https://cargox.digital/api/bdt/openapi.json (Swagger UI: /api/bdt/docs)'),
]
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/user/CargoX/research/notes/07b_openapi_schema_dump.md'
REF = '#/components/schemas/'
FLAG_KEYS = ('nullable', 'readOnly', 'writeOnly', 'deprecated', 'uniqueItems')
CONSTRAINT_KEYS = ['nullable', 'readOnly', 'writeOnly', 'default', 'minLength', 'maxLength', 'minimum',
                   'maximum', 'exclusiveMinimum', 'exclusiveMaximum', 'pattern', 'minItems', 'maxItems',
                   'uniqueItems', 'example', 'examples', 'deprecated', 'const']


def refname(r):
    return r[len(REF):] if r.startswith(REF) else r


def esc(s):
    if s is None:
        return ''
    s = str(s).replace('|', '\\|').replace('\n', ' ').strip()
    return re.sub(r'\s+', ' ', s)


def render_type(p):
    if p is None:
        return 'any'
    if p is True or p == {}:
        return 'any'
    if '$ref' in p:
        return f'→`{refname(p["$ref"])}`'
    for comb in ('allOf', 'oneOf', 'anyOf'):
        if comb in p:
            parts = [render_type(x) for x in p[comb]]
            return (' & ' if comb == 'allOf' else ' \\| ').join(parts)
    t = p.get('type')
    if isinstance(t, list):
        t = ' \\| '.join(t)
    if 'enum' in p and t != 'array':
        vals = ', '.join('`%s`' % v if v is not None else '`null`' for v in p['enum'])
        return f'{t or "enum"} enum[{vals}]'
    if t == 'array':
        return f'array<{render_type(p.get("items"))}>'
    if t == 'object':
        ap = p.get('additionalProperties')
        if 'properties' in p:
            inner = ', '.join(f'{k}: {render_type(v)}' for k, v in p['properties'].items())
            return f'object{{{inner}}}'
        if ap is not None:
            if ap == {} or ap is True:
                return 'object<string, any>'
            return f'object<string, {render_type(ap)}>'
        return 'object'
    if t is None:
        return 'any'
    if 'format' in p:
        return f'{t}({p["format"]})'
    return t


def constraints(p):
    out = []
    for k in CONSTRAINT_KEYS:
        if k in p:
            v = p[k]
            if k in FLAG_KEYS and isinstance(v, bool):
                out.append(k if v else f'{k}=false')
            else:
                out.append(f'{k}={json.dumps(v, ensure_ascii=False)}')
    if p.get('type') == 'array' and isinstance(p.get('items'), dict):
        it = p['items']
        for k in ('maxLength', 'minLength', 'format', 'pattern'):
            if k in it:
                out.append(f'items.{k}={json.dumps(it[k])}')
    for comb in ('anyOf', 'oneOf'):
        for x in p.get(comb, []) or []:
            if isinstance(x, dict):
                for k in ('maxLength', 'minLength', 'format', 'pattern', 'minimum', 'maximum'):
                    if k in x and '$ref' not in x:
                        out.append(f'{comb}.{k}={json.dumps(x[k])}')
    return ', '.join(out)


def enum_labels(s):
    labels = {}
    for m in re.finditer(r'\*\s+`([^`]*)`\s+-\s+(.*)', s.get('description') or ''):
        labels[m.group(1)] = m.group(2).strip()
    return labels


def dump_spec(letter, fname, origin, w):
    d = json.load(open(BASE + fname))
    S = d.get('components', {}).get('schemas', {})
    ops = []
    for path, item in d['paths'].items():
        for method, op in item.items():
            if method in ('parameters', 'summary', 'description', 'servers'):
                continue
            ops.append((method.upper(), path, op))
    refs_by_schema = collections.defaultdict(set)

    def walk(obj, owner):
        if isinstance(obj, dict):
            for k, v in obj.items():
                if k == '$ref' and isinstance(v, str):
                    refs_by_schema[refname(v)].add(owner)
                else:
                    walk(v, owner)
        elif isinstance(obj, list):
            for v in obj:
                walk(v, owner)
    for name, s in S.items():
        walk(s, f'schema `{name}`')
    for m, p, op in ops:
        walk(op, f'op `{m} {p}`')
    reach = collections.defaultdict(set)
    for m, p, op in ops:
        seen, stack = set(), []

        def collect(o):
            if isinstance(o, dict):
                for k, v in o.items():
                    if k == '$ref' and isinstance(v, str):
                        stack.append(refname(v))
                    else:
                        collect(v)
            elif isinstance(o, list):
                for v in o:
                    collect(v)
        collect(op)
        while stack:
            n = stack.pop()
            if n in seen:
                continue
            seen.add(n)
            reach[n].add(f'{m} {p}')
            collect(S.get(n, {}))

    info = d.get('info', {})
    w(f'# Part {letter} — `{fname}`')
    w('')
    w(f'- Source: {origin}')
    w(f'- OpenAPI {d.get("openapi")}; info.title="{info.get("title")}"; info.version="{info.get("version")}"; '
      f'description="{esc(info.get("description"))}"; termsOfService={info.get("termsOfService")}; '
      f'contact={json.dumps(info.get("contact"))}; license={json.dumps(info.get("license"))}; '
      f'servers={json.dumps(d.get("servers"))}; externalDocs={json.dumps(d.get("externalDocs"))}')
    w(f'- Counts: {len(ops)} operations across {len(d["paths"])} paths; {len(S)} component schemas; '
      f'{len(d.get("components", {}).get("securitySchemes", {}))} security schemes.')
    w('')
    w(f'## {letter}.1 Security schemes')
    w('')
    w('| name | type | in | name/scheme | bearerFormat | description |')
    w('|---|---|---|---|---|---|')
    for n, s in d.get('components', {}).get('securitySchemes', {}).items():
        w(f'| `{n}` | {s.get("type")} | {s.get("in", "")} | {s.get("name", s.get("scheme", ""))} | {s.get("bearerFormat", "")} | {esc(s.get("description"))} |')
    w('')
    w(f'## {letter}.2 Operation index')
    w('')
    w('| # | method | path | operationId | tag | security (alternatives) | deprecated |')
    w('|---|---|---|---|---|---|---|')
    for i, (m, p, op) in enumerate(ops, 1):
        sec = ' / '.join('+'.join(x.keys()) if x else '(none)' for x in op.get('security', [])) or '(global)'
        w(f'| {letter}{i} | {m} | `{p}` | `{op.get("operationId")}` | {", ".join(op.get("tags", []))} | {sec} | {"yes" if op.get("deprecated") else ""} |')
    w('')
    w(f'## {letter}.3 Operation details')
    w('')
    for i, (m, p, op) in enumerate(ops, 1):
        w(f'### {letter}{i}. {m} `{p}`')
        w('')
        w(f'- operationId: `{op.get("operationId")}`; tags: {", ".join(op.get("tags", []))}' + ('; **deprecated**' if op.get('deprecated') else ''))
        if op.get('summary'):
            w(f'- summary: {esc(op["summary"])}')
        if op.get('description'):
            w(f'- description: {esc(op["description"])}')
        sec = op.get('security', [])
        w('- security (any of): ' + (', '.join('`' + '+'.join(x.keys()) + '`' if x else '`none`' for x in sec) or 'global default'))
        params = op.get('parameters', [])
        if params:
            w('- parameters:')
            w('')
            w('  | in | name | type | required | description |')
            w('  |---|---|---|---|---|')
            for pa in params:
                sch = pa.get('schema', {})
                ty = render_type(sch)
                cons = constraints(sch)
                if cons:
                    ty += f' ({cons})'
                w(f'  | {pa.get("in")} | `{pa.get("name")}` | {ty} | {"yes" if pa.get("required") else "no"} | {esc(pa.get("description"))} |')
            w('')
        rb = op.get('requestBody')
        if rb:
            cts = list(rb.get('content', {}).keys())
            schs = {render_type(v.get('schema')) for v in rb['content'].values()}
            w(f'- requestBody (required={rb.get("required", False)}): content-types {", ".join("`"+c+"`" for c in cts)}; schema {" / ".join(sorted(schs))}')
            for ct, v in rb['content'].items():
                sch = v.get('schema', {})
                if 'properties' in sch:  # inline multipart schemas (ninja)
                    for fname2, fp in sch['properties'].items():
                        w(f'  - inline field `{fname2}`: {render_type(fp)}{" (required)" if fname2 in sch.get("required", []) else ""} {esc(constraints(fp))}')
        else:
            w('- requestBody: none declared')
        w('- responses:')
        for code, r in op.get('responses', {}).items():
            ctn = r.get('content', {})
            body = '; '.join(f'`{ct}` {render_type(v.get("schema"))}' for ct, v in ctn.items()) if ctn else 'no body'
            ex = ''
            for ct, v in ctn.items():
                if 'examples' in v:
                    ex = ' examples: ' + esc(json.dumps({k: e.get('value') for k, e in v['examples'].items()}))
            w(f'  - **{code}** — {esc(r.get("description"))} — {body}{ex}')
        w('')

    w(f'## {letter}.4 Schemas (alphabetical)')
    w('')
    w('| schema | kind | #fields/#values | #operations reaching it |')
    w('|---|---|---|---|')
    for name in sorted(S, key=str.lower):
        s = S[name]
        kind = 'enum(' + str(s.get('type', '')) + ')' if 'enum' in s else s.get('type', '?')
        cnt = len(s.get('enum', [])) if 'enum' in s else len(s.get('properties', {}))
        w(f'| [`{name}`](#{letter.lower()}-schema-{name.lower()}) | {kind} | {cnt} | {len(reach.get(name, []))} |')
    w('')
    for name in sorted(S, key=str.lower):
        s = S[name]
        w(f'<a id="{letter.lower()}-schema-{name.lower()}"></a>')
        w(f'### {letter}: {name}')
        w('')
        meta = []
        if s.get('type'):
            meta.append(f'type `{s["type"]}`')
        if s.get('title') and s.get('title') != name:
            meta.append(f'title "{s["title"]}"')
        if 'additionalProperties' in s:
            meta.append(f'additionalProperties={json.dumps(s["additionalProperties"])}')
        if s.get('type') == 'array':
            meta.append(f'items: {render_type(s.get("items"))}')
        for comb in ('allOf', 'oneOf', 'anyOf'):
            if comb in s:
                meta.append(f'{comb}: {render_type({comb: s[comb]})}')
        w('- ' + '; '.join(meta) if meta else '- (no type)')
        if 'enum' in s:
            labels = enum_labels(s)
            w(f'- enum with {len(s["enum"])} values:')
            w('')
            w('  | value | label |')
            w('  |---|---|')
            for v in s['enum']:
                w(f'  | `{v}` | {esc(labels.get(str(v), ""))} |')
            w('')
        elif s.get('description'):
            w(f'- description: {esc(s["description"])}')
        props = s.get('properties', {})
        req = set(s.get('required', []))
        if props:
            w('')
            w('| field | type | R | constraints | description |')
            w('|---|---|---|---|---|')
            for fname2, p in props.items():
                w(f'| `{fname2}` | {render_type(p)} | {"R" if fname2 in req else ""} | {esc(constraints(p))} | {esc(p.get("description", ""))} |')
            w('')
            missing = req - set(props)
            if missing:
                w(f'- required but not in properties: {sorted(missing)}')
        rb = sorted(refs_by_schema.get(name, []))
        if rb:
            w(f'- referenced directly by: {"; ".join(rb)}')
        uo = sorted(reach.get(name, []))
        if uo:
            w(f'- reachable from operations: {"; ".join("`"+x+"`" for x in uo)}')
        else:
            w('- reachable from operations: **none** (orphan schema — emitted by the generator but not used by any public operation)')
        w('')


L = []
w = L.append
w('# 07b — CargoX public OpenAPI specs: full machine-generated dump')
w('')
w('Generated by `notes/scripts/gen_openapi_dump.py` (re-run it to refresh). Three public specs are dumped:')
w('')
for letter, fname, origin in SPECS:
    w(f'- **Part {letter}** `corpus/api/{fname}` — {origin}')
w('')
w('Conventions: `→X` = reference to schema X; **R** = listed in `required`; `A \\| B` = anyOf/oneOf alternatives '
  '(in OAS 3.1 specs `X \\| null` means nullable); constraints are copied verbatim. Enum labels are parsed from '
  'drf-spectacular `* \\`value\\` - Label` description lines (Part A only; django-ninja enums carry no labels). '
  'Interpretation lives in `07_api_and_data_model.md`.')
w('')
for letter, fname, origin in SPECS:
    if os.path.exists(BASE + fname):
        dump_spec(letter, fname, origin, w)
open(OUT, 'w').write('\n'.join(L) + '\n')
print('wrote', OUT, len(L), 'lines')
