#!/usr/bin/env python3
"""Turns a solution folder into the exact SharePoint tool calls for one install phase.
Generic: works for any solution whose solution.json follows this shape (lists, libraries, seed, build, pages, files).

usage:
  make_plan.py <solution_dir> lists     <site_url> <siteKey>                  -> calls that create the lists and libraries
  make_plan.py <solution_dir> seed      <site_url> <siteKey> <install.json> [--samples]  -> calls that add the starter rows
  make_plan.py <solution_dir> read      <site_url> <siteKey> <install.json> <outdir>     -> calls that read every list back (saveTo outdir/live_<key>.json)
  make_plan.py <solution_dir> install   <site_url> <discover_result.json>    -> writes install.json (site + list ids) from a discover_sharepoint_lists result
  make_plan.py <solution_dir> upload    <site_url> <siteKey> <out_dir> <discover_result.json>  -> calls that make library folders, then upload the built pages and the files
  make_plan.py <solution_dir> views     <site_url> <siteKey> <install.json>                    -> calls that create extra views (custom HTML views are then applied with the view-HTML helper)
Lists may carry an optional "view" (All Items fields, query, row limit) and "formatters" (column formatting JSON per column).
Files marked "binary": true (images) are uploaded base64; the plan writes the encoded copy into <out_dir>/b64/.
Each plan is a JSON array of {"tool", "arguments", "argFiles"?, "saveTo"?}; run the calls in order with the SharePoint tools.
"""
import sys, os, json, re
from pathlib import Path

def load(p):
    with open(p, encoding="utf-8") as stream:
        return json.load(stream)

def source_file(sol, relative, transport=False):
    root = Path(sol).resolve()
    path = (root / relative).resolve()
    skill_root = (root / "../../Skills").resolve()
    skill_names = {"personalize-story", "storyline-designer", "look-designer"}
    local = path.is_relative_to(root)
    skill = (path.is_relative_to(skill_root) and
             bool(path.relative_to(skill_root).parts) and
             path.relative_to(skill_root).parts[0] in skill_names and
             path.suffix == ".md")
    if not local and not skill:
        raise ValueError("source is outside the solution and its canonical skills: " + relative)
    if not path.is_file() and not (transport and Path(str(path) + ".b64").is_file()):
        raise FileNotFoundError("missing solution dependency: " + str(path))
    return str(path)
def site_path(site): return re.sub(r"^https?://[^/]+", "", site.rstrip("/"))
def lists_def(sol): return {L["key"]: load(os.path.join(sol, L["file"])) for L in load(os.path.join(sol, "solution.json"))["lists"]}
def col_json(c): return json.dumps(c)
def plan_lists(sol, site, key):
    S = load(os.path.join(sol, "solution.json")); out = []
    for k, L in lists_def(sol).items():
        cols = [{"internalName": "Title", "displayName": "Title", "type": "Text", "editSchemaXml": '<Field InternalName="Title" Type="Text" DisplayName="%s" />' % L["titleLabel"]}] + L["columns"]
        view = {"name": "All Items", "viewFields": ["LinkTitle"] + [c["internalName"] for c in L["columns"]][:14], "isNewView": False, "isDefaultView": True}
        if L.get("view"): view.update({k: v for k, v in L["view"].items() if k in ("viewFields", "query", "rowLimit")})
        out.append({"tool": "create_or_update_list", "arguments": {"siteKey": key, "listName": L["name"], "isNewList": True, "addNavLink": True, "templateType": "GenericList",
            "listDescription": L["description"], "columns": [col_json(c) for c in cols], "views": [json.dumps(view)], "enableApprovals": False, "restriction_to_author": False, "isManualColumnCreation": True}})
    for k, L in lists_def(sol).items():
        for fld, fmt in (L.get("formatters") or {}).items():
            out.append({"tool": "apply_column_formatting_v2", "arguments": {"siteKey": key, "listName": L["name"], "internalFieldName": fld, "customFormatterJson": json.dumps(fmt), "isRevertOperation": False}})
    for lib in S.get("libraries", []):
        out.append({"tool": "create_or_update_list", "arguments": {"siteKey": key, "listName": lib["name"], "isNewList": True, "addNavLink": False, "templateType": "DocumentLibrary",
            "listDescription": lib.get("description", ""), "columns": [col_json({"internalName": "Title", "displayName": "Title", "type": "Text", "editSchemaXml": '<Field InternalName="Title" Type="Text" DisplayName="Title" />'})],
            "views": [json.dumps({"name": "All Documents", "viewFields": ["LinkFilename"], "isNewView": False})], "enableApprovals": False, "restriction_to_author": False, "isManualColumnCreation": True}, "okIfExists": True})
    return out
def plan_install(sol, site, disc):
    r = load(disc); r = r.get("result", r); r = r.get("result", r) if isinstance(r.get("result"), dict) else r
    by = {l["title"]: l for l in r["lists"]}; S = load(os.path.join(sol, "solution.json")); out = {"site": site.rstrip("/"), "name": S["name"], "lists": {}}
    for k, L in lists_def(sol).items():
        l = by.get(L["name"])
        if not l: raise SystemExit("list not found on the site: " + L["name"])
        out["lists"][k] = {"id": l["id"], "url": re.sub(r"/(Forms/)?[^/]+\.aspx$", "", l["serverRelativeUrl"])}
    return out
def norm_rows(rows, cols):
    types = {c["internalName"]: c["type"] for c in cols}; items = []
    for r in rows:
        ks, vs = [], []
        for k, v in r.items():
            if v in (None, "") or k == "ID": continue
            if types.get(k) == "Boolean" or isinstance(v, bool): v = "1" if (v is True or str(v).lower() in ("yes", "true", "1")) else "0"
            ks.append(k); vs.append(str(v))
        items.append({"fieldInternalNames": ks, "values": vs})
    return items
def plan_seed(sol, site, key, inst, samples):
    S = load(os.path.join(sol, "solution.json")); I = load(inst); D = lists_def(sol); out = []
    for s in S.get("seed", []):
        if s.get("sample") and not samples: continue
        rows = load(os.path.join(sol, s["file"]))
        if not rows: continue
        items = norm_rows(rows, D[s["list"]]["columns"])
        for i in range(0, len(items), 100):
            out.append({"tool": "create_list_items_v2", "arguments": {"siteKey": key, "listUrl": I["lists"][s["list"]]["url"], "items": items[i:i + 100]}})
    return out
def plan_read(sol, site, key, inst, outdir):
    I = load(inst); D = lists_def(sol)
    return [{"tool": "list_items", "arguments": {"siteKey": key, "listId": I["lists"][k]["id"], "rowLimit": 500, "viewFields": ["ID", "Title"] + [c["internalName"] for c in D[k]["columns"]]},
             "saveTo": os.path.join(outdir, "live_%s.json" % k)} for k in D]
def plan_upload(sol, site, key, outdir, lib_ids=None):
    S = load(os.path.join(sol, "solution.json")); p = site_path(site); out = []
    # folders inside libraries must exist before an upload: create them parent first (a color stamp can fail; the folder is still made)
    host = re.match(r"^https?://[^/]+", site).group(0); need = {}
    for f in S.get("files", []):
        parts = f["to"].split("/"); lib = parts[0]
        for d in range(2, len(parts) + 1): need.setdefault(lib, set()).add("/".join(parts[1:d]))
    for lib, paths in need.items():
        for depth in sorted({x.count("/") for x in paths}):
            fs = [x for x in sorted(paths) if x.count("/") == depth]
            if not fs: continue
            out.append({"tool": "create_folder", "arguments": {"siteKey": key, "listFullUrl": host + p + "/" + lib, "listId": (lib_ids or {}).get(lib, ""),
                "folders": [dict({"name": x.split("/")[-1], "folderColor": "DARK_BLUE"}, **({"relativeFolderPath": x.rsplit("/", 1)[0]} if "/" in x else {})) for x in fs]}, "okIfExists": True})
    for pg in S.get("pages", []):
        out.append({"tool": "upload_file", "arguments": {"siteKey": key, "folderServerRelativeUrl": p + "/SitePages", "fileName": pg["file"], "contentType": "text", "overwrite": True}, "argFiles": {"content": os.path.join(outdir, pg["file"])}})
    for f in S.get("files", []):
        args = {"siteKey": key, "folderServerRelativeUrl": p + "/" + f["to"], "fileName": os.path.basename(f["from"]), "contentType": "text", "overwrite": True}
        src = source_file(sol, f["from"], transport=f.get("binary", False))
        if f["from"].startswith("forms/"):
            src = os.path.join(outdir, f["from"])
            if not os.path.isfile(src):
                raise FileNotFoundError("missing built review form: " + src)
        if f.get("binary"):
            import base64
            pre = src + ".b64"  # Text-only downloads carry a transport copy.
            if os.path.exists(pre): src = pre
            else:
                bdir = os.path.join(outdir, "b64"); os.makedirs(bdir, exist_ok=True); src = os.path.join(bdir, os.path.basename(f["from"]) + ".b64")
                with open(source_file(sol, f["from"]), "rb") as stream:
                    encoded = base64.b64encode(stream.read()).decode("ascii")
                with open(src, "w", encoding="ascii") as stream:
                    stream.write(encoded)
            args["contentType"] = "base64"
        out.append({"tool": "upload_file", "arguments": args, "argFiles": {"content": src}})
    return out
def plan_views(sol, site, key, inst):
    S = load(os.path.join(sol, "solution.json")); D = lists_def(sol); out = []
    for v in S.get("views", []):
        L = D[v["list"]]; view = {"name": v["name"], "viewFields": v["viewFields"], "isNewView": True, "isDefaultView": False, "rowLimit": v.get("rowLimit", 100)}
        if v.get("layout"): view["viewType2"] = v["layout"]
        if v.get("query"): view["query"] = v["query"]
        out.append({"tool": "create_or_update_list", "arguments": {"siteKey": key, "listName": L["name"], "isNewList": False, "addNavLink": False, "templateType": "GenericList", "views": [json.dumps(view)],
            "columns": [], "enableApprovals": False, "restriction_to_author": False, "isManualColumnCreation": True}, "then": ({"applyViewHtml": os.path.join(sol, v["html"]), "viewName": v["name"]} if v.get("html") else None)})
    return out
if __name__ == "__main__":
    a = sys.argv[1:]; sol, phase = a[0], a[1]
    if phase == "lists": r = plan_lists(sol, a[2], a[3])
    elif phase == "install": r = plan_install(sol, a[2], a[3])
    elif phase == "seed": r = plan_seed(sol, a[2], a[3], a[4], "--samples" in a)
    elif phase == "read": r = plan_read(sol, a[2], a[3], a[4], a[5])
    elif phase == "views": r = plan_views(sol, a[2], a[3], a[4])
    elif phase == "upload":
        ids = {}
        if len(a) > 5:
            r0 = load(a[5]); r0 = r0.get("result", r0); r0 = r0.get("result", r0) if isinstance(r0.get("result"), dict) else r0
            ids = {l["title"]: l["id"] for l in r0["lists"]}
        r = plan_upload(sol, a[2], a[3], a[4], ids)
    else: raise SystemExit(__doc__)
    print(json.dumps(r, ensure_ascii=False))
