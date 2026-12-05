# Using Story Hub

## The idea

Marketing publishes a few **official storylines**. Each is a sequence of scenes with words, numbers, sources and narration. A seller makes a **customer's version** of one: the customer's facts, logo, colours and look, plus, for each scene marketing opened to sellers, *keep official*, *rewrite for this customer* or *leave out*. Unchanged scenes use live official data when the host supplies it; shared customer links use the saved official version until the player is rebuilt and republished.

Nobody edits HTML. Everything lives in lists, and Copilot in SharePoint does the writing through three skills with interactive forms.

## For marketing

### Draft a storyline

In Copilot on the hub site:

> Draft a storyline from <a deck, brief or page in this tenant>

The **storyline-designer** skill reads the source, proposes 8 to 12 scenes (context, problem, the turn, proof, what you can do, trust, the path, call to action), picks a scene type for each, and shows a form where you edit every scene: words, numbers and sources, visual data, product screen, and whether sellers may change it (**Seller editable**) or leave it out (**Optional**). Submit to save it as a Draft storyline.

Preview it: `SitePages/Storyboard.html#~<storyline slug>/edit`. Draft preview requires live list results from the HTML host; otherwise review the saved rows.

Publish it: "Publish the <name> storyline". Status becomes Official, and sellers can pick it.

### Change an official scene

> Change the problem scene in <storyline> to ...

Customers who did not change that scene can get the live update. **Refresh and republish** the hub so shared customer links carry it (see [INSTALL.md](../INSTALL.md#refresh-and-upgrade)).

### Design a look

> Design a look from our brand kit

The **look-designer** skill builds a look from a brand kit, website or colours (base look, background, four accents, heading font) and shows a form with a live preview. Saved looks appear in every story's look menu next to the eight built in: Signature, Aurora, Atmospheric Precision, Exuberant Expression, Interactive Systems, Typographic Impact, Controlled Disruption and Geometric Wit.

### Wording packs

The **Audience Packs** list holds industry and department wording (content types, messy file names, examples) that scenes pull in with `{{tokens}}`. Edit rows directly; add a row for a new industry.

## For sellers

### Make a customer's version

> Personalize a story for Contoso

The **personalize-story** skill researches the customer (your organization's own content first, then the public web), then shows a form with:

- the facts it found, each with a source (priority, pain, goal, industry, department, headquarters, size);
- the logo and brand colours;
- the storyline and the look;
- every scene marketing opened to sellers: *Official*, *Their version* (edit the words) or *Leave out*.

Submit, and it saves the customer and their changes and gives you the **presenter view**. Open that view and use **Copy customer link** to produce the shared version.

Change it later the same way: "Change Woodgrove's problem scene", "Use the Midnight Frontier look for Zava".

### Present

Open the presenter view: `SitePages/Storyboard.html#<customer>/edit`.

| Control | Does |
|---|---|
| **Play** (P) | Plays the story with narration, scene by scene |
| **Voice on / off** (M) | Narration on or off |
| **Chapters** (C) | Jump to any scene |
| Arrow keys, Page Up / Down, Space | Previous and next scene |
| Home / End | First and last scene |
| Drag the 3D view | Look around; it eases back |
| **Look menu** (in the header) | Switch look in place; also **Copy customer link** |

### Share with the customer

In the presenter view, open the look menu and choose **Copy customer link**. The link embeds the customer's details, changes and chosen look; it is not encrypted and contains no live customer record. Do not include confidential details. The viewer needs page and image access, not list access; tenant sharing policies still apply. Existing links use refreshed official scenes after the player is rebuilt and republished. Customer edits require a newly copied link.

## Picking a look

The Looks list has a **Look gallery** view: a preview card for every look (sample slide, colours, light or dark, 3D city style) and the exact value to put in a customer's Look column. All Items groups the rows by look type with colour chips.

## Writing for customers

Tailor by choosing what to show, not by telling the customer what they care about: "The fictional Legal team's score gains 10 points", not "Woodgrove's focus". Real figures must come from authorized sources. The personalize-story skill follows this rule.

## The hub home page

`SitePages/Home.html` is built for the people who come to watch or share a story, not just the people who make them.

- **Customer stories come first**, grouped by storyline. Each group has a coloured band (Storylines > Storyline color) and ends with a *New <storyline> story* card that starts the personalize-story skill.
- **Every card is titled with its storyline**, with the customer as the subtitle. Tags show the **Industry** and who it is **For** (a team, or *Whole company* when Department is empty or says company-wide). A line appears only when a story is tailored, for example *Retail edition · 2 scenes written for Zava*. Ten Zava stories stay easy to tell apart.
- **Each card's header is drawn in the story's look** (its colours and motif), so you can see the style at a glance.
- **By storyline / By customer** switches the grouping; search and the storyline, status and owner filters narrow the list.
- **Storylines** sit at the bottom for authors.

Name customer rows `<Customer> · <Storyline title>` (the personalize-story skill does this). The page and the player hide the ` · <storyline>` part where the storyline is already shown.
