#!/usr/bin/env python3
"""Story Hub page builder.
Fills the player and home templates with one hub's site URL, list IDs and a saved copy of the official stories.
usage: python3 build_pages.py hub.json snapshot.json out_dir
  hub.json      {"site": "https://<tenant>.sharepoint.com/sites/<hub>", "name": "Story Hub", "lists": {"storylines": "<guid>", "scenes": ..., "customers": ..., "changes": ..., "looks": ..., "packs": ...}}
  snapshot.json {"storylines": [...], "scenes": [...], "looks": [...], "packs": [...]}  rows as field->value (seed files or a live export)
The saved copy is what customers see through a customer link (they have no list access). Rebuild after marketing publishes."""
import re, sys, os, json, base64, io
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
def rd(p):
    with open(os.path.join(ROOT, p), encoding='utf-8') as stream:
        return stream.read()
def mini(c):
    c = re.sub(r'/\*.*?\*/', '', c, flags=re.S); c = re.sub(r'\s*\n\s*', '', c); c = re.sub(r'\s*([{};,>])\s*', r'\1', c); return c.replace(';}', '}')
def js(o): return json.dumps(o, ensure_ascii=False).replace('</', '<\\/')
def rb(path):
    """Binary assets ship twice: the file itself and a .b64 text copy (for installers that can only fetch text)."""
    p = os.path.join(ROOT, path)
    if os.path.exists(p):
        with open(p, 'rb') as stream:
            return stream.read()
    with open(p + '.b64', encoding='ascii') as stream:
        return base64.b64decode(stream.read().strip(), validate=True)
def datauri(path, mime):
    return 'data:%s;base64,%s' % (mime, base64.b64encode(rb(path)).decode())
LISTNAMES = {"storylines": "Storylines", "scenes": "Scenes", "customers": "Customers", "changes": "Customer Changes", "looks": "Looks", "packs": "Audience Packs"}
TYPES = [{"key": "hook", "name": "Big numbers"}, {"key": "tension", "name": "Messy pile"}, {"key": "enrich", "name": "Sorted columns"}, {"key": "lift", "name": "Before and after"},
         {"key": "everyday", "name": "Make something"}, {"key": "automate", "name": "Flow with checkpoints"}, {"key": "knowledge", "name": "Hub and spokes"}, {"key": "publish", "name": "Page assembles"},
         {"key": "agents", "name": "Network"}, {"key": "trust", "name": "Shield"}, {"key": "roi", "name": "Three stages"}, {"key": "doors", "name": "Choices"}]
def build(hub, snap, out):
    site = hub["site"].rstrip("/"); path = re.sub(r'^https?://[^/]+', '', site)
    lists = {}
    for k, v in hub["lists"].items():
        v = v if isinstance(v, dict) else {"id": v}
        lists[k] = {"id": v["id"], "key": "list:%s/%s" % (site, v["id"]), "name": LISTNAMES[k], "url": v.get("url") or "%s/Lists/%s" % (path, LISTNAMES[k].replace(' ', ''))}
    def manifest(keys): return js([{"kind": "list", "spItemUrl": lists[k]["key"], "webUrl": site, "listId": lists[k]["id"], "listServerRelativeUrl": lists[k]["url"]} for k in keys if k in lists])
    L = json.loads(rd('player/looks.json'))
    skins = L["skins"]; bases = L["bases"]; aliases = L["aliases"]
    import glob as _g
    def _assets(sub):
        base = os.path.join(ROOT, 'assets', sub); out = {}
        for p in sorted(set(x[:-4] if x.endswith('.b64') else x for x in _g.glob(os.path.join(base, '**', '*.jpg*'), recursive=True) if x.endswith(('.jpg', '.jpg.b64')))):
            out[os.path.relpath(p, base)[:-4].replace(os.sep, '/')] = datauri(os.path.relpath(p, ROOT), 'image/jpeg')
        return out
    heroes = _assets('heroes'); screens = _assets('screens')
    # keep the page small: only landing images some storyline or customer in this hub can use
    _sl = {str(r.get('Slug', '')).lower() for r in snap.get('storylines', [])}
    def _ik(s):
        s = str(s or '').lower()
        for pat, key in [(r'retail|consumer|grocery|food', 'retail'), (r'life|pharma|bio', 'life-sciences'), (r'financ|bank|insur', 'financial-services'), (r'manufact|industr|energy|auto', 'manufacturing'), (r'health|hospital|care', 'healthcare')]:
            if re.search(pat, s): return key
        return 'generic'
    _use = {'generic'} | {s + '/generic' for s in _sl}
    for c in snap.get('customers', []):
        ik = _ik(c.get('Industry')); _use.add(ik); _use.add(str(c.get('Storyline', '')).lower() + '/' + ik)
    for r in snap.get('storylines', []):
        for ln in str(r.get('HeroImages', '') or '').splitlines():
            if ':' in ln: _use.add(ln.split(':', 1)[1].strip().replace('asset:', '').strip())
    heroes = {k: v for k, v in heroes.items() if k in _use}
    # full-quality landing images live as files on the site (AgentAssets/Story images/<storyline>--<industry>.jpg);
    # SharePoint's page host inlines static <img> tags at load, so the page lists them and the runtime picks one.
    # Only a small generic copy stays embedded, as a fallback.
    HERO_DIR = os.environ.get('SB_HERO_DIR', 'AgentAssets/Story images')
    hero_tags = ''.join('<img hidden alt="" data-hero="%s" data-orig="%s" src="%s">' % ((k,) + (('%s/%s/%s.jpg' % (site, HERO_DIR.replace(' ', '%20'), k.replace('/', '--'))),) * 2) for k in sorted(heroes))
    heroes = {k: v for k, v in heroes.items() if k == 'generic'}
    _scr = {m.strip() for r in snap.get('scenes', []) for m in re.findall(r'asset:\s*([\w/-]+)', str(r.get('ScreenImage', '') or ''))}
    screens = {k: v for k, v in screens.items() if k in _scr}
    from PIL import Image
    ic = Image.open(io.BytesIO(rb('assets/story-hub-icon.png'))).convert('RGBA'); s = max(ic.size); sq = Image.new('RGBA', (s, s), (0, 0, 0, 0)); sq.paste(ic, ((s - ic.size[0]) // 2, (s - ic.size[1]) // 2))
    buf = io.BytesIO(); sq.resize((80, 80), Image.LANCZOS).save(buf, 'PNG', optimize=True); copi = 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode()
    final = (':root{--storylogo:url(' + copi + ')}body.pi-storyhub .brand .bm{width:22px!important;height:22px!important;border-radius:0!important;transform:none!important;box-shadow:none!important;border:0!important;'
             'background:var(--storylogo) center/contain no-repeat!important;flex:none}.mk-h i.cp{background:var(--storylogo) center/contain no-repeat!important;border-radius:0!important;box-shadow:none!important}')
    required = {"storylines", "scenes", "customers", "changes", "looks", "packs"}
    missing = required - snap.keys()
    if missing:
        raise ValueError("snapshot is missing lists: " + ", ".join(sorted(missing)))
    official = [r for r in snap["storylines"] if str(r.get("Status", "")).lower() == "official"]
    slugs = {str(r.get("Slug", "")).lower() for r in official}
    snapshot = {
        "storylines": official,
        "scenes": [r for r in snap["scenes"] if str(r.get("Storyline", "")).lower() in slugs],
        "looks": snap["looks"],
        "packs": snap["packs"],
    }
    # the saved copy drops look styles and settings that match the built-in copy already in the page
    _bi = {x['key']: x for x in skins}; _lk = []
    for r in snapshot['looks']:
        r = dict(r); k = str(r.get('Key', '')).lower(); x = _bi.get(k)
        if x and str(r.get('Styles', '')) == x.get('css', ''): r.pop('Styles', None)
        if x:
            try:
                if json.loads(r.get('ThemeSettings') or 'null') == x['theme']: r.pop('ThemeSettings', None)
            except (TypeError, json.JSONDecodeError) as error:
                raise ValueError("invalid ThemeSettings for look " + k) from error
        if k in bases and str(r.get('Styles', '')) == bases[k]: r.pop('Styles', None)
        _lk.append(r)
    snapshot['looks'] = _lk
    hubcfg = {"site": site, "name": hub.get("name", "Story Hub"), "lists": {k: {"key": v["key"], "url": v["url"]} for k, v in lists.items()}}
    rt = rd('player/runtime.js')
    for a, b in [("__HUB__", js(hubcfg)), ("__SNAP__", js(snapshot)), ("__SKINS__", js([dict({k: x[k] for k in ('key', 'name', 'note', 'scheme', 'theme', 'swatch', 'base')}, city=x.get('city', '')) for x in skins])),
                 ("__ALIASES__", js(aliases)), ("__HEROES__", js(heroes)), ("__SCREENS__", js(screens)), ("__TYPES__", js(TYPES))]:
        assert rt.count(a) == 1, a; rt = rt.replace(a, b)
    tpl = rd('player/player.html'); struct = rd('player/structure.css'); extra = rd('player/extra.css')
    first = skins[0]
    css = '<style>' + mini(struct + extra) + '</style>\n' + ''.join('<style data-base="%s"%s>%s</style>\n' % (bk, '' if bk == first['base'] else ' media="not all"', mini(bv)) for bk, bv in bases.items()) + \
          ''.join('<style data-skin="%s"%s>%s</style>\n' % (x['key'], '' if x['key'] == first['key'] else ' media="not all"', mini(x['css'])) for x in skins) + '<style id="sb-final">' + final + '</style>\n' + \
          '<script>document.documentElement.className+=" sb-wait";setTimeout(function(){document.documentElement.classList.remove("sb-wait")},2500);</script>'
    logo_script = '<script>' + rd('player/logo.js') + '</script>\n'
    page = tpl.replace('@@STYLES@@', css + logo_script).replace('@@MANIFEST@@', manifest(["storylines", "scenes", "customers", "changes", "looks", "packs"])) \
              .replace('@@CFG@@', '<div id="sb-heroes" hidden>' + hero_tags + '</div>\n<script type="application/json" id="sb-config">' + js({"file": "Storyboard.html"}) + '</script>\n').replace('@@RUNTIME@@', rt)
    assert '@@' not in page
    home = rd('pages/home.html')
    for a, b in [("__MANIFEST__", manifest(["storylines", "scenes", "customers", "changes", "looks"])), ("__HUB__", js(hubcfg)), ("__SNAP__", js(dict({k: snapshot[k] for k in ["storylines", "scenes"]}, looks=[{c: v for c, v in r.items() if c not in ("Styles", "ThemeSettings")} for r in snapshot["looks"]]))),
                 ("__SKINS__", js([dict({k: x[k] for k in ('key', 'name', 'note', 'swatch', 'scheme')}, city=x.get('city', '')) for x in skins])), ("__ALIASES__", js(aliases)), ("__HUBNAME__", hub.get("name", "Story Hub"))]:
        home = home.replace(a, b)
    home = home.replace('</head>', logo_script + '</head>', 1)
    rendered = {'Storyboard.html': asciify(page), 'Home.html': asciify(home)}
    solution = json.loads(rd('solution.json'))
    for item in solution['files']:
        if item['from'].startswith('forms/'):
            rendered[item['from']] = asciify(rd(item['from']).replace('</head>', logo_script + '</head>', 1))
    for name, content in rendered.items():
        size = len(content.encode('ascii'))
        if size >= 1_000_000:
            raise ValueError("%s is %d bytes; page uploads must be under 1 MB" % (name, size))
    os.makedirs(out, exist_ok=True)
    for name, content in rendered.items():
        target = os.path.join(out, name)
        os.makedirs(os.path.dirname(target), exist_ok=True)
        with open(target, 'w', encoding='ascii') as stream:
            stream.write(content)
    return out
def asciify(s):
    """Pages are saved ASCII-only: \\uXXXX inside scripts, \\X inside styles, &#N; in markup."""
    def ent(t): return ''.join(c if ord(c) < 128 else '&#%d;' % ord(c) for c in t)
    def jsu(c):
        o = ord(c)
        if o < 128: return c
        if o < 0x10000: return '\\u%04x' % o
        o -= 0x10000; return '\\u%04x\\u%04x' % (0xD800 + (o >> 10), 0xDC00 + (o & 0x3FF))
    s = s.lstrip('\ufeff'); out = []; pos = 0
    for m in re.finditer(r'(<script[^>]*>)(.*?)(</script>)|(<style[^>]*>)(.*?)(</style>)', s, re.S):
        out.append(ent(s[pos:m.start()]))
        if m.group(1): out.append(m.group(1) + ''.join(jsu(c) for c in m.group(2)) + m.group(3))
        else: out.append(m.group(4) + ''.join(c if ord(c) < 128 else '\\%x ' % ord(c) for c in m.group(5)) + m.group(6))
        pos = m.end()
    out.append(ent(s[pos:])); r = ''.join(out); assert all(ord(c) < 128 for c in r); return r
if __name__ == '__main__':
    with open(sys.argv[1], encoding='utf-8') as stream:
        hub = json.load(stream)
    with open(sys.argv[2], encoding='utf-8') as stream:
        snap = json.load(stream)
    out = sys.argv[3] if len(sys.argv) > 3 else 'out'
    build(hub, snap, out); print('built', out, [(f, os.path.getsize(os.path.join(out, f))) for f in os.listdir(out)])
