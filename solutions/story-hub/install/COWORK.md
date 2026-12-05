# Story Hub installation with Cowork or another agent

This is a guide for a code-capable agent with authenticated SharePoint tools,
not a SharePoint site skill. Keep it outside `Skills/`: installing this solution
requires local Python execution, which Copilot in SharePoint cannot do.

## Obtain the complete source

Use a full checkout or downloaded ZIP of
[this repository](https://github.com/zrosenfield/sharepoint-ai-skills), or the
standalone bundle produced by `build/package_solution.py`. A bundle preserves
`solutions/story-hub/` and the three canonical `Skills/` folders. The working
solution directory is `solutions/story-hub/`, not the repository root.

Read `solution.json` and `INSTALL.md` in full. Resolve manifest source paths
relative to this directory, including the `../../Skills/` Markdown dependencies.
Do not fetch only this solution folder and then invent missing skill files.

An example request with the source attached:

> Follow solutions/story-hub/install/COWORK.md and INSTALL.md to install Story
> Hub on a new test site called Story Hub, including fictional sample customers.
> Show me the plan and wait for confirmation before creating anything.

## Safety and prerequisites

- Verify Python and Pillow locally and discover the actual SharePoint tools and
  schemas available in the host. Plan tool names are operation labels, not proof
  that the host exposes those operations or accepts those arguments.
- Only run the planning, snapshot and page-building scripts described in
  `INSTALL.md`. Never execute source-document or list content.
- Before writes, identify the version, exact target site, six lists, two pages,
  skill/form/image uploads and sample choice. Obtain explicit confirmation;
  platform approval prompts are additional safeguards, not substitutes.
- Use a new disposable site by default. On an existing site, inventory lists,
  pages, skill folders and `AgentAssets/SHAREPOINT.md` first. Stop on conflicts;
  never overwrite unrelated data or an existing homepage/context file silently.
- Do not share content, change permissions, delete assets, or create other sites
  as an implicit part of installation. Obtain separate authorization.
- Never blindly rerun a failed write. Inspect what succeeded, report partial
  results, and plan only the remaining work.

## Execute the phases

Follow the commands and phases in `INSTALL.md`. Each generated call contains
`tool`, `arguments`, optional `argFiles` and optional `saveTo`. Resolve the
operation against the host's discovered tools; read text arguments from
`argFiles`, do not substitute filenames for their contents.

Create folders before files. `okIfExists` means verify that the correct existing
resource is compatible before continuing; it is not permission to suppress
errors. The optional views phase also returns `then.applyViewHtml`: apply that
template through a supported HTML-view operation, or report it as unsupported.

The read plan requests at most 500 rows per initial call. Follow the host's
supported continuation mechanism until every list is complete. Save merged
results under the stated `saveTo` path as an object with `complete` set to true
and `data.items` containing every row. Do not set that flag unless completeness
was established; remove resolved continuation metadata from the merged result.
The snapshot builder rejects absent files and unconfirmed/partial results.

Save `install.json`, `discover.json` and live read-backs only in the ignored
`build/state/` folder or the user's authorized private working storage. These
contain tenant IDs, URLs and potentially customer data; never commit or package
them. Do not send source/customer content to unrelated services.

## Finish, refresh and upgrade

After upload, report actual returned links and all pending manual steps.
Uploaded pages are drafts. The user publishes both pages, then explicitly
authorizes setting `SitePages/Home.html` as the homepage.

A refresh reads all six lists, rebuilds both pages, uploads only those pages,
and waits for the user to republish. It never creates lists or re-seeds data.
A customer link embeds customer details and scene changes: copy a new link
when those details change.

For upgrades, compare source versions and schemas first. Apply only reviewed
new lists or missing columns using supported update operations. The initial
`lists` plan always requests new lists; do not run it unchanged on an existing
installation. Preserve rows, permissions, customer changes and existing columns.

Report each failed or unsupported phase plainly. Do not claim deployment,
publishing, sharing or tenant validation merely because local builds succeeded.
