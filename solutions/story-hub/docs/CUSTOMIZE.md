# Customizing Story Hub

Most customizing needs no code: it is list rows, made through the skills or edited directly.

| You want | Do this |
|---|---|
| Your own story (any product or programme) | "Draft a storyline from <deck>"; set **Product**, **Product icon** and **Seller name** on the storyline |
| Your brand | "Design a look from our brand kit"; set it as the storyline's **Default look** |
| Industry wording | Add or edit **Audience Packs** rows; use their columns as `{{tokens}}` in scenes |
| Default words for tokens | The storyline's **Token defaults**, one `name: words` per line |
| What sellers may change | **Seller editable** and **Optional** on each scene |
| A product screenshot in a scene | Scene **Product screen** = `Image` and **Screen image** = a link to an image on the site |
| A video link in a scene | **Link text** and **Link** on the scene |

## Make each storyline's world its own

| Setting | Where | Example |
|---|---|---|
| Districts (the city's neighbourhoods) | Storyline **World settings** `districts:` | `districts: SharePoint \| OneDrive \| Teams \| Exchange \| Entra \| Agents` |
| Road stage names | `stages:` | `stages: Crawl \| Walk \| Run` or `stages: First \| Next \| Then` |
| End-of-road tower | `destination:` and `destinationnote:` (`{{short}}` allowed) | `destination: Back to work` |
| Default alert on the messy pile | `alert:` | `alert: Changed by an agent` |
| Rooftop page labels (Page assembles) | `pages:` | `pages: Site \| Mailbox \| Channel \| Identity` |
| The caption under the followed file, per scene | Scene **File caption** | `Rewound to 2:13 AM` |
| The camera, per scene | Scene **Camera**: Auto, Aerial, Street, Follow, Orbit | |
| Look | Storyline **Default look** | `Interactive Systems` |

The sample storylines show both: *Put your content to work* (fictional content workflow, Signature look, Crawl/Walk/Run to Back to work) and *Undo what an agent did* (fictional recovery workflow, Interactive Systems look, workloads as districts, First/Next/Then to Back to work). Neither describes a vendor product.

## The 3D city

Every scene plays in one city built from the customer's data:

| City element | Comes from |
|---|---|
| Districts (up to 8) | The storyline's World settings `districts:`, else the rows of its first *Before and after* scene, else its *Sorted columns* scene |
| Hub tower colour, road edges, Frontier tower | Customer **Brand color** and **Accent color** |
| Logo on the hub and Frontier towers | Customer **Logo** (SVG) |
| The file followed through the story | The customer's **Story file**, else the first messy file name in the *Messy pile* scene |
| Checkpoint stations | `step:` lines of the *Flow with checkpoints* scene |
| Labels over the city | Each scene's Visual data |
| Materials | The look: dark looks render a night city with glowing windows; light looks an architect's model with soft shadows; bold looks (Exuberant, Geometric, Disruption, Typographic) a poster style with ink outlines |

What a scene changes in the city stays for the rest of the story, so the city at the close shows everything the story did.

## Changing the player (code)

The player is `player/player.html` (template with the 3D engine, scenes and the city), `player/runtime.js` (reads the lists, applies a customer's changes, looks, customer links), `player/structure.css`, `player/extra.css` and `player/looks.json` (the eight built-in looks).

- **Build:** `python3 build/build_pages.py <install.json> <snapshot.json> <out_dir>` builds `Storyboard.html` and `Home.html` (needs Pillow). `build/snapshot.py` turns the list read-backs into the snapshot.
- **City scenes:** the `WLAYOUTS` (camera shot and labels per scene type) and `WSTATES` (what the city shows) objects in `player.html`. Scene types map to player keys: Big numbers `hook`, Messy pile `tension`, Sorted columns `enrich`, Before and after `lift`, Make something `everyday`, Flow with checkpoints `automate`, Hub and spokes `knowledge`, Page assembles `publish`, Network `agents`, Shield `trust`, Three stages `roi`, Choices `doors`.
- **A new scene type:** add a choice to the **Scene type** column, a `WLAYOUTS` and `WSTATES` entry, and a row in the canonical [Scene types reference](../../../Skills/storyline-designer/references/SCENE_TYPES.md) so the skill can use it.
- Keep pages ASCII-only (the build escapes the rest) and free of network calls; SharePoint's HTML page sandbox blocks them. Libraries come through the page's library manifest.

After any change, rebuild, upload both pages and publish them.

## Layers: official, industry, customer

A customer's story is built in layers; each layer only changes what it names.

| Layer | Owner | Where |
|---|---|---|
| Official storyline | Marketing | Storylines, Scenes |
| Industry version | Marketing | Audience Packs row with **Storyline** set (wording, **World settings** such as agent names) and Customer Changes rows with Customer = `industry:<Industry>` (scene rewrites for every customer in that industry) |
| Customer version | Seller | Customers row (facts, **World settings**, Story file) and Customer Changes rows for that customer |

Later layers win: a seller's change to a scene replaces the industry version of that scene.

## Landing images

The opening image is picked in this order: the storyline's **Hero images** (`<industry>: <image>` and `default: <image>` lines), then `assets/heroes/<storyline slug>/<industry>.jpg`, `assets/heroes/<storyline slug>/generic.jpg`, `assets/heroes/<industry>.jpg`, `assets/heroes/generic.jpg`. Industries: retail, life-sciences, financial-services, manufacturing, healthcare, generic. Full-size images live on the site as `AgentAssets/Story images/<storyline slug>--<industry>.jpg` (or `<industry>.jpg` for every storyline), copied from `assets/story-images/`. To change one, upload a new file with the same name: no rebuild needed. A new storyline or industry needs one rebuild so the page lists the new name. SharePoint's page viewer only loads images that are written into the page, so the page lists them as hidden `<img>` tags and picks one at runtime; a small generic copy stays embedded as a fallback.

## Product screenshots

Built-in product screens include Document library, Assistant chat, Approval, Knowledge base, Live page, Recovery console and Recovery preview (recreated in HTML, labelled Illustrative). For a real screenshot, put a JPG in `assets/screens/` and set a scene's **Product screen** to `Image` and **Screen image** to `asset:<file name without .jpg>`. The build embeds only screenshots a scene uses.
