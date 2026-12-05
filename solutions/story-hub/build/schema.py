"""Story Hub list schema: one source for the installer and for create_or_update_list calls."""
import json
SCENE_TYPES = ["Big numbers", "Messy pile", "Sorted columns", "Before and after", "Make something", "Flow with checkpoints", "Hub and spokes", "Page assembles", "Network", "Shield", "Three stages", "Choices"]
LOOKS = ["Signature", "Aurora", "Atmospheric Precision", "Exuberant Expression", "Interactive Systems", "Typographic Impact", "Controlled Disruption", "Geometric Wit"]
SCREENS = ["None", "Document library", "Assistant chat", "Approval", "Knowledge base", "Live page", "Image", "Recovery console", "Recovery preview"]
def T(n, d=None): return {"internalName": n, "displayName": d or n, "type": "Text"}
def N(n, d=None): return {"internalName": n, "displayName": d or n, "type": "Note"}
def C(n, ch, d=None, dv=None):
    c = {"internalName": n, "displayName": d or n, "type": "Choice", "choices": ch}
    if dv: c["defaultValueFields"] = {"defaultValue": dv}
    return c
def B(n, d=None): return {"internalName": n, "displayName": d or n, "type": "Boolean"}
def Num(n, d=None): return {"internalName": n, "displayName": d or n, "type": "Number"}
def title(lbl): return {"internalName": "Title", "displayName": "Title", "type": "Text", "editSchemaXml": '<Field InternalName="Title" Type="Text" DisplayName="%s" />' % lbl}
LISTS = {
 "storylines": {"name": "Storylines", "url": "Storylines", "title": "Storyline", "desc": "Official stories from marketing. One row per storyline; its scenes live in Scenes.",
   "cols": [T("Slug"), C("Status", ["Official", "Draft", "Retired"], dv="Draft"), T("Version"), T("Owner"), T("Product"), C("ProductIcon", ["Story Hub", "None"], "Product icon", "None"),
            T("SellerName", "Seller name"), N("Description"), T("HeadlineLine1", "Headline line 1"), T("HeadlineLine2", "Headline line 2"), N("Lede"), N("OpeningNarration", "Opening narration"),
            T("GenericName", "Generic name"), T("DefaultLook", "Default look"), N("Defaults", "Token defaults"), N("Summary"), N("Sources"), N("Disclaimer"), N("Notes"),
            T("PublicUrl", "Public link"), T("IntroVideoTitle", "Intro video title"), T("IntroVideoUrl", "Intro video link"), T("Color", "Storyline color"), C("World", ["City", "Network"], "World", "City"), N("WorldSettings", "World settings"), N("HeroImages", "Hero images")]},
 "scenes": {"name": "Scenes", "url": "Scenes", "title": "Scene", "desc": "The scenes of each storyline, in order. Sellers can change scenes marked Seller editable.",
   "cols": [T("Storyline"), T("SceneKey", "Scene key"), Num("SceneOrder", "Order"), C("SceneType", SCENE_TYPES, "Scene type", "Big numbers"), T("Kicker"), N("Heading"), N("Body"), N("Narration"),
            T("Stat1Value", "Stat 1 value"), T("Stat1Label", "Stat 1 label"), T("Stat2Value", "Stat 2 value"), T("Stat2Label", "Stat 2 label"), N("Source"), N("Visual", "Visual data"),
            C("Screen", SCREENS, "Product screen", "None"), T("ScreenImage", "Screen image"), T("Accent"), T("LinkText", "Link text"), T("LinkUrl", "Link"), B("SellerEditable", "Seller editable"), B("Optional"), T("FileCaption", "File caption"), C("Camera", ["Auto", "Aerial", "Street", "Follow", "Orbit"], "Camera", "Auto"), T("Beat")]},
 "changes": {"name": "Customer Changes", "url": "Customer Changes", "title": "Change", "desc": "A seller's changes to the official story for one customer. Everything not changed here follows marketing's latest version.",
   "cols": [T("Customer"), T("Storyline"), T("SceneKey", "Scene key"), C("Change", ["Rewrite", "Hide", "Add after"], dv="Rewrite"), C("SceneType", SCENE_TYPES, "Scene type"), T("Kicker"), N("Heading"), N("Body"), N("Narration"),
            T("Stat1Value", "Stat 1 value"), T("Stat1Label", "Stat 1 label"), N("Visual", "Visual data"), N("Reason")]},
 "looks": {"name": "Looks", "url": "Looks", "title": "Look", "desc": "Every look in the story player: full looks (settings and styles), variations of a look (colours, font, city style), and the shared styles they build on.",
   "cols": [T("Key"), C("BaseLook", LOOKS, "Base look", "Signature"), T("Background", "Variation background"), T("Accent1", "Variation accent 1"), T("Accent2", "Variation accent 2"), T("Accent3", "Variation accent 3"), T("Accent4", "Variation accent 4"),
            C("HeadingFont", ["Default", "Serif", "Condensed", "Rounded", "Mono"], "Heading font", "Default"), N("Notes"),
            C("LookType", ["Variation", "Full look", "Shared styles"], "Look type", "Variation"), T("MenuNote", "Menu note"), C("Scheme", ["Dark", "Light"], "Scheme", "Dark"),
            C("SharedStyles", ["Presentation", "Signature"], "Shared styles", "Presentation"), T("Swatch", "Colors"), C("CityStyle", ["Auto", "Night city", "Architect's model", "Poster"], "City style", "Auto"),
            T("BuildingColor", "Building color"), N("ThemeSettings", "Theme settings"), N("Styles"), Num("SortOrder", "Sort order"), B("HideFromMenu", "Hide from menu")]},
 "customers": {"name": "Customers", "url": "Customers", "title": "Customer", "desc": "One row per customer story: a few facts, a logo, the storyline and the look.",
   "cols": [T("Slug"), T("ShortName", "Short name"), T("Storyline"), T("Industry"), T("Department"), N("Priority"), N("Pain"), N("Goal"), T("BrandColor", "Brand color"), T("AccentColor", "Accent color"),
            N("HookLine", "Hook line"), N("CloseLine", "Close line"), C("StoryStatus", ["Draft", "Ready", "Shared"], "Story status", "Draft"), N("Logo"), T("StoryStyle", "Look"), T("Owner"), T("Website"), T("Headquarters"), T("CompanySize", "Company size"), N("Sources"), N("ResearchNotes", "Research notes"), T("StoryFile", "Story file"), N("WorldSettings", "World settings")]},
 "packs": {"name": "Audience Packs", "url": "Audience Packs", "title": "Audience", "desc": "Words for an industry or a department, used by every storyline's {{tokens}}.",
   "cols": [C("PackType", ["Industry", "Department"], "Pack type", "Industry"), T("FocusFunction", "Focus function"), N("ContentTypes", "Content types"), N("MessyFiles", "Messy files"),
            N("KnowledgeExample", "Knowledge example"), N("PublishExample", "Publish example"), N("Prompt"), N("AutomateExample", "Automate example"), N("Phrases"), T("Storyline"), N("WorldSettings", "World settings")]},
}
# optional per-list All Items view and column formats (the installer applies them after creating the list)
_CHIP = {"elmType": "span", "style": {"display": "inline-block", "width": "16px", "height": "16px", "border-radius": "4px", "margin-right": "4px", "vertical-align": "middle", "border": "1px solid rgba(0,0,0,.2)", "background-color": ""}}
def _chip(expr): c = json.loads(json.dumps(_CHIP)); c["style"]["background-color"] = expr; return c
_SCH = "https://developer.microsoft.com/json-schemas/sp/v2/column-formatting.schema.json"
_SWATCH = {"$schema": _SCH, "elmType": "div", "style": {"display": "=if(@currentField == '', 'none', 'flex')", "align-items": "center"}, "attributes": {"title": "@currentField"},
           "children": [_chip("=substring(@currentField, 0, 7)"), _chip("=substring(@currentField, 9, 16)"), _chip("=substring(@currentField, 18, 25)")]}
_ONE = {"$schema": _SCH, "elmType": "div", "style": {"display": "=if(@currentField == '', 'none', 'flex')", "align-items": "center"},
        "children": [_chip("@currentField"), {"elmType": "span", "txtContent": "@currentField", "style": {"font-family": "Consolas, monospace", "font-size": "12px"}}]}
VIEWS = {"looks": {"viewFields": ["LinkTitle", "Swatch", "MenuNote", "Scheme", "CityStyle", "SharedStyles", "BaseLook", "Background", "Accent1", "Accent2", "HeadingFont", "SortOrder", "HideFromMenu", "Key"],
                   "query": '<GroupBy Collapse="FALSE"><FieldRef Name="LookType" /></GroupBy><OrderBy><FieldRef Name="SortOrder" Ascending="TRUE" /></OrderBy>', "rowLimit": 100}}
FORMATTERS = {"looks": {"Swatch": _SWATCH, "Background": _ONE, "Accent1": _ONE, "Accent2": _ONE}}
def create_args(key, existing=False, only=None):
    L = LISTS[key]; cols = [c for c in L["cols"] if not only or c["internalName"] in only]
    if not existing: cols = [title(L["title"])] + cols
    view = {"name": "All Items", "viewFields": ["LinkTitle"] + [c["internalName"] for c in L["cols"]][:14], "isNewView": False, "isDefaultView": True}
    if existing: view = {"name": "All Items", "viewFields": [c["internalName"] for c in cols], "isNewView": False}
    a = {"listName": L["name"], "isNewList": not existing, "addNavLink": not existing, "templateType": "GenericList", "listDescription": L["desc"],
         "columns": [json.dumps(c) for c in cols], "views": [json.dumps(view)], "enableApprovals": False, "restriction_to_author": False, "isManualColumnCreation": True}
    return a
if __name__ == "__main__":
    import os
    os.makedirs(os.path.join(os.path.dirname(__file__), "..", "lists"), exist_ok=True)
    for k, L in LISTS.items():
        json.dump(dict({"name": L["name"], "url": L["url"], "titleLabel": L["title"], "description": L["desc"], "columns": L["cols"]}, **({"view": VIEWS[k]} if k in VIEWS else {}), **({"formatters": FORMATTERS[k]} if k in FORMATTERS else {})), open(os.path.join(os.path.dirname(__file__), "..", "lists", k + ".json"), "w"), indent=1)
    print("ok")
