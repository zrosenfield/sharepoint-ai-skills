# Changelog

## Public-distribution scrub

- Replaced vendor branding, official-theme claims and product screenshots with independent fictional workflows and neutral looks.
- Removed product-promotion links and source-attributed sample figures.
- Rendered SVG logos as inert image resources and escaped customer department text in both home-page views.
- Built review forms now embed the shared logo renderer; the upload planner requires those built forms.

## Repository integration

- Standalone kit at `solutions/story-hub/`, linked from the repository indexes.
- Canonical prose skills in top-level `Skills/`; executable review forms stay
  with the solution and deploy outside the skill folders.
- Cowork installation guide and standalone ZIP packager, with no duplicated
  installer scripts or committed tenant state.
- Complete-read confirmation, page-size enforcement, and exclusion of Draft
  and Retired storylines from the published snapshot.
- Fictional sample figures and owners replace internal-source claims; sharing,
  refresh/republish and scoped removal limitations are explicit.

## 1.3.0 (December 2026)

- **Full-quality landing images:** images are files in `AgentAssets/Story images` instead of being squeezed into the page; Storyboard.html is about half the size (≈480 KB). Swap an image by uploading a file with the same name.
- **Home cards drawn in each story's look**, with Industry and For (audience) tags; the tailoring line shows only when a story has its own scenes.
- **Look gallery** view on the Looks list (preview card per look); All Items grouped by look type with colour chips; variation-only columns renamed.
- **Sample interfaces use the customer's own names** (knowledge base, assistant chat, file list), not fixed Contoso samples.
- **Tone:** no more "<Customer>'s focus/priority" lines; stories highlight the department instead. Scene citations moved to Sources and notes.
- Fixes: the Network map crash that fell back to the dots view; list reads now include every column.
- Installer: binary (image) uploads, a views phase, and list views/column formats from `lists/*.json`.

## 1.2.0 (December 2026)

- **Worlds:** Storylines > World picks the 3D visual (City or Network); Scenes > Beat picks a moment in it. New Network world for systems and agent stories: agents mapped to the items they touched, an evidence board, a rewind timeline, governance and restore waves.
- **Second sample storyline:** *Undo what an agent did* (fictional recovery workflow), with a Zava sample customer.
- **Industry layer:** Audience Packs tied to a storyline (Storyline, World settings) and Customer Changes for `industry:<name>` rewrite scenes for every customer in an industry.
- **Landing images per storyline and industry** (Storylines > Hero images; `assets/heroes/<storyline>/<industry>.jpg`). The build embeds only images the hub uses.
- **Governance Agent screens** recreated in HTML (Product screen *Governance agent* and *Governance agent rewind*); real screenshots via `asset:<name>`.
- Customers > World settings overrides the storyline's per customer.
- **Home page redesign:** customer stories first, grouped by storyline (or by customer), search and filters, cards titled with the storyline and a tailoring line, a *New story* card per storyline, storylines moved to the bottom. New Storylines > Storyline color column; customer rows are named `<Customer> · <Storyline>`.

## 1.1.0 (December 2026)

- **One 3D city for every scene.** The customer's departments become districts, their brand colour lights the hub tower and their logo sits on it. Each scene type has its own planned camera shot, and what a scene changes stays for the rest of the story.
- **The story file.** One of the customer's files is followed from the messy pile to the road to Frontier.
- **Looks change the materials:** night city, architect's model, or poster style.
- **"Stays live" scene:** the publishing scene illustrates a shared published player. Official updates reach customer links only after rebuilding and republishing it.
- The look menu moved into the header and stays there after switching looks.
- Readable text panel over the 3D view.

## 1.0.0 (December 2026)

- Storylines, Scenes, Customers, Customer Changes, Looks and Audience Packs lists.
- The 3D player with eight built-in looks and customer links that need no list access.
- personalize-story, storyline-designer and look-designer skills with interactive forms.
- Solution manifest and installer phases.
