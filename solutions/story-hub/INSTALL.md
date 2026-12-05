# Installing Story Hub

> Experimental, unofficial and unsupported. The local kit can be checked and
> built without a tenant; actual SharePoint installation requires tenant
> validation on a disposable site.

## Requirements

| Requirement | Purpose |
|---|---|
| A SharePoint test site and permission to manage its lists and files | Creates six lists and uploads pages, forms, skills and images |
| SharePoint HTML pages in Site Pages | Hosts `Home.html` and `Storyboard.html`; ordinary HTML file hosting is not equivalent |
| Copilot in SharePoint with interactive HTML previews | Runs the three authoring/personalization skills |
| Cowork or another authenticated agent with SharePoint tools and local Python execution | Executes the installation operations |
| Python 3.10+ and Pillow | Plans operations and builds the pages |
| A browser with WebGL | Runs the 3D worlds; text and simpler visuals remain available without the bundled 3D library |

The kit creates no flows, apps or tenant-wide settings. Required HTML page and
interactive form features may not be available in every tenant.

## Quick path: a code-capable agent

Download the whole repository, or create the standalone bundle below. Attach
the source to Cowork and ask it to follow
[the Cowork installation guide](install/COWORK.md). Specify the target test site
and whether to include fictional sample customers.

The installer guide is not an installable SharePoint skill. The Python scripts
generate plans and pages; they do **not** authenticate to SharePoint or execute
remote changes themselves. No browser-console paste-in installer is supplied.

The agent must show the plan and obtain confirmation before writes. It executes
the phases below using supported tools and reports anything unavailable.

## Get the complete kit

Work from a full repository checkout. Paths below assume its root is the current
directory; site-specific values belong in local ignored files, never the source.

```powershell
python -m pip install -r .\solutions\story-hub\requirements.txt
python .\solutions\story-hub\build\package_solution.py --check
python .\solutions\story-hub\build\package_solution.py --output .\solutions\story-hub\build\packages\story-hub.zip
```

The ZIP includes `solutions/story-hub/`, the three required canonical `Skills/`
folders, and the repository license. It excludes generated output and tenant
state. Extract it with that layout intact. The packager refuses to overwrite an
existing ZIP; choose a new filename for a new export.

## Installation phases

Before using an existing site, check for conflicting list titles, page names,
skill folders and site context. `Home.html` and `Storyboard.html` must not
overwrite unrelated pages. Review existing `AgentAssets/SHAREPOINT.md` before
merging context; preserve a private copy and the previous homepage for removal.
The kit's `site/SHAREPOINT.md` must be uploaded to the library root.

| Phase | Operation |
|---|---|
| Site | Use the named test site, or create one after confirmation; resolve its site key |
| Lists | Create Storylines, Scenes, Customers, Customer Changes, Looks and Audience Packs; create or verify AgentAssets |
| Install record | Discover the created list IDs and URLs and save `install.json` |
| Seed | Add two sample storylines, 21 scenes, 12 audience packs and 10 look rows; optionally add seven customer stories and seven change rows |
| Read | Read every page of all six lists into local read-back files |
| Build | Combine complete read-backs and build both HTML pages |
| Upload | Create folders, upload pages, linked skill Markdown, forms, context and images |
| Views | Optionally create and apply Look gallery if HTML list views are supported |
| Publish | The user publishes both uploaded pages |
| Homepage | Set Home.html as the homepage only after separate approval and publication |

### Generate the plans

These are local planning commands, not remote installers. The authenticated
agent supplies the exact site URL/key and saves the discovery tool's result.

```powershell
$solution = '.\solutions\story-hub'
$state = Join-Path $solution 'build\state'
$output = Join-Path $solution 'build\output'
New-Item -ItemType Directory -Force $state, $output | Out-Null
$site = 'https://YOUR-TENANT.sharepoint.com/sites/YOUR-TEST-SITE'
$siteKey = 'KEY-RETURNED-BY-THE-HOST'
python "$solution\build\make_plan.py" $solution lists $site $siteKey
python "$solution\build\make_plan.py" $solution install $site "$state\discover.json"
```

Save the install command's JSON output to `$state\install.json` as UTF-8. Then:

```powershell
python "$solution\build\make_plan.py" $solution seed $site $siteKey "$state\install.json" --samples
python "$solution\build\make_plan.py" $solution read $site $siteKey "$state\install.json" $state
```

Omit `--samples` to skip customer rows. Starter storylines, scenes, packs and looks
remain necessary. The seed plan is for initial installation only; rerunning it
can duplicate rows.

Execute each generated operation using the host's discovered SharePoint tools,
loading any `argFiles` content and saving each `saveTo` result. Stop on failures
and reconcile partial writes before retrying. Never treat `okIfExists` as a
general error-suppression instruction.

### Read all pages and build

The read plan's first call has a 500-row limit. The agent must collect every page
using the host's supported continuation mechanism, merge the rows and save all
six `live_<key>.json` files. Each merged file must have this shape:

```json
{
  "complete": true,
  "data": {
    "items": []
  }
}
```

The empty array above describes the format, not permission to discard rows.
Set `complete` only after verifying collection completeness. The snapshot
builder rejects missing files, read errors and unresolved pagination.

```powershell
python "$solution\build\snapshot.py" $state "$state\snapshot.json"
python "$solution\build\build_pages.py" "$state\install.json" "$state\snapshot.json" $output
python "$solution\build\make_plan.py" $solution upload $site $siteKey $output "$state\discover.json"
python "$solution\build\make_plan.py" $solution views $site $siteKey "$state\install.json"
```

Each built page must be under 1 MB; the builder enforces this. Images live
separately in `AgentAssets/Story images`; `.b64` copies support text-only file
transport. The upload plan resolves canonical skills from `../../Skills/` and
forms from this kit's `forms/`, without maintaining duplicate skill sources.

The build also prepares all three review forms under the output's `forms/`
directory, embedding the shared inert-image logo renderer. Upload those built
forms, not the source templates; the planner requires them. No vendor logos or
product screenshots are part of the neutral sample.

## After installation

1. Open and publish `SitePages/Home.html` and `SitePages/Storyboard.html`.
2. Confirm whether to replace the homepage; keep the previous page address.
3. Try the generic story at `SitePages/Storyboard.html#~content-to-work/edit`,
   and, if samples were included, `SitePages/Storyboard.html#woodgrove/edit`.
4. Try all three skills: personalize a story, draft a storyline, design a look.
5. With separate authorization, grant viewers the necessary page and image
   access. Customer links do not grant access or bypass tenant sharing policies.
6. Verify an intended viewer can open the page and images without list access.

## Live data, snapshots and sharing

With live list results supplied by the SharePoint HTML host, the player reads
the lists. Without those results, it uses embedded **Official** storylines,
their scenes, looks and audience packs; Draft/Retired storylines and customer
rows are not embedded. List access is not an absolute guarantee that the host
will supply live results. Check `window.SB_SOURCE` when diagnosing the player.

Published HTML contains the embedded official content, including source notes,
look settings and audience packs. Review those fields before granting access.
Never put private notes in content intended for external viewers.

**Copy customer link** embeds customer details and scene changes in the URL.
It is not encrypted and it is not a live customer record: anyone receiving it
and page access can read those details. Do not put confidential information in
such a link. After customer edits, copy and share a new link.

Changes to official stories reach existing customer links only after rebuilding,
uploading and **republishing** the player. Uploaded drafts are not published.

## Refresh and upgrade

Refresh runs Read, Build and the two page uploads only, followed by publishing.
It does not re-seed rows, recreate lists, overwrite site context or reset the
homepage.

For upgrades, compare schemas first and apply only confirmed additions through
supported update operations. The initial Lists plan requests new lists and must
not be rerun unchanged against an existing installation. Preserve customer rows,
changes, columns and permissions. Re-upload reviewed skills/forms/context and
refresh the pages. There is no automatic schema migration or resume script.

## Removal

On a site created only for this experiment, a site owner may delete that test
site after confirming no unrelated work has been added.

On a shared site, review each asset against the private installation record,
then recycle only the six solution-created lists, the two solution-created
pages, the three installed Story Hub skill folders, and solution-owned forms
and image files. Preserve unrelated files in `AgentAssets/StoryHub/` and
`AgentAssets/Story images/`; never delete the whole AgentAssets library.

Restore the prior homepage. Restore or merge the prior `SHAREPOINT.md`; do not
delete another solution's context. Remove sharing grants only after confirming
they were added for this installation. There is no automatic uninstall script.

## Troubleshooting

| Symptom | Response |
|---|---|
| Missing canonical skill file | Use the full checkout or standalone bundle, not only the solution folder |
| HTML downloads instead of opening | Required HTML page hosting is unavailable; stop rather than promising a working hub |
| Interactive preview is unavailable | Use direct list editing; the authoring skill workflow cannot run in that host |
| Folder upload fails | Verify the parent folder exists and the returned library/path is correct |
| Partial or capped list read | Collect supported continuations before setting `complete` |
| Old story after refresh | Publish both uploaded drafts and reload; customer edits require a new copied link |
| Blank 3D area | Verify WebGL and the host-provided Babylon library; confirm the text fallback remains usable |
| Existing list/page/context | Stop and agree on reuse or a fresh site; do not overwrite unrelated resources |
| Upload pending approval | Wait for the user and report the pending operation, not completion |
