# Story Hub

**One official story. A version for each customer.**

> **Experimental, personal and unsupported.** This is a complete sample kit,
> not a Microsoft product or production-ready template. Local validation does
> not establish tenant compatibility. Try it on a disposable SharePoint site.

This independently authored kit is not affiliated with, endorsed by, or an
official offering from Microsoft. Platform names describe installation
requirements only. `Official` is an internal editorial status for your own
storylines, not a vendor certification. Samples use fictional workflows and
neutral branding; no vendor logos or product screenshots are supplied.

Story Hub stores official storylines in SharePoint lists and plays them as
browser-based 3D presentations. Marketing drafts the story and chooses which
scenes sellers may change. Sellers review customer facts, pick a look and save
their version through Copilot in SharePoint.

Two fictional sample storylines demonstrate the **City** and **Network** worlds:
*Put your content to work* and *Undo what an agent did*. Sample figures,
workflows, customers and product screens are illustrative, not benchmarks or
feature commitments. The player is not tied to one product.

![Story Hub: edit a list item, then rebuild and republish the shared story. Fictional sample content.](docs/images/social-card.png)

## What you get

| Component | Purpose |
|---|---|
| Storylines and Scenes | Official narrative, scene types, sources, seller-editable and optional scenes |
| Customers and Customer Changes | Customer facts and scene overrides, without duplicating every official scene |
| Looks and Audience Packs | Shared brand looks, industry and department wording |
| Home.html | Story hub with grouping, filters and links |
| Storyboard.html | City/Network player, presenter controls, narration and copied customer links |
| Three linked SharePoint skills | Personalize a story, draft a storyline, design a look |
| Forms, images and site context | Approved interactive review templates and `SHAREPOINT.md` |
| Python planning/build scripts | Generate installation calls, build pages and package the complete kit |
| Fictional starter rows | 2 storylines, 21 scenes, 12 audience packs, 10 look rows; optionally 7 customer stories and 7 changes |

## Install

Start with **[INSTALL.md](INSTALL.md)**. It contains prerequisites, local
commands, every installation phase, publishing, refresh, upgrade and removal.

For Cowork or another code-capable SharePoint agent, use
**[install/COWORK.md](install/COWORK.md)** with the full repository or standalone
ZIP attached. The guide requires confirmation before changes.

The scripts generate plans and pages; they do not authenticate to SharePoint
or execute remote changes. There is no browser-console paste-in installer.
Copilot in SharePoint can run the three authoring skills after deployment, but
cannot execute the Python installation scripts.

To validate and export the standalone kit from the repository root:

```powershell
python .\solutions\story-hub\build\package_solution.py --check
python .\solutions\story-hub\build\package_solution.py --output .\solutions\story-hub\build\packages\story-hub.zip
```

The bundle contains the solution and required canonical skill folders, not the
rest of the repository. Keep its folder layout intact.

## Canonical skills

| Skill | Role |
|---|---|
| [personalize-story](../../Skills/personalize-story/) | Reviews customer facts and scene changes before saving |
| [storyline-designer](../../Skills/storyline-designer/) | Reviews Draft storylines and scenes; confirms publication |
| [look-designer](../../Skills/look-designer/) | Reviews a variation of an existing player look before saving |

These folders contain prose/Markdown only. Executable forms stay in this kit's
`forms/` directory and deploy to `AgentAssets/StoryHub/forms/`. The manifest
uploads canonical Markdown to `AgentAssets/Skills/` without duplicate copies.
Uploading the skill folders alone does not install the lists or forms.

## Live versus shared

When the SharePoint HTML host supplies live list data, unchanged scenes can use
the current official version. Shared customer links use the official snapshot
embedded in the published page: **rebuild, upload and republish** to update it.

Copied links embed customer details and scene changes in the URL. Those details
are not encrypted or a live customer record. Copy a new link after customer
edits, and never include confidential information. Viewers still need page and
image access; a link does not bypass sharing policies.

Review all official snapshot content before sharing. Draft/Retired storylines
and customer rows are not embedded in the built pages.

## Guides and maintenance

- [Using the hub](docs/USING.md): authoring, presenting, sharing and controls
- [Customization](docs/CUSTOMIZE.md): storylines, looks, worlds and images
- [Data model](docs/DATA-MODEL.md): list columns and internal names
- [Worlds](docs/WORLDS.md): City and Network
- [Asset provenance](assets/PROVENANCE.md): redistribution and third-party marks
- [Changelog](CHANGELOG.md)

Deployment code, templates, seed data and images live here. Installable
SharePoint skills remain in top-level `Skills/`. Keep real site URLs, list IDs,
customer exports and generated pages in ignored working directories.

## Removal and license

Follow [the scoped removal guide](INSTALL.md#removal). On a shared site, recycle
only assets verified as created by this installation; preserve the shared
AgentAssets library, unrelated files, prior homepage and other site context.

Repository-owned code and content use the root [MIT license](../../LICENSE).
Microsoft names and marks remain Microsoft's property. See asset provenance
before reusing the visual material.
