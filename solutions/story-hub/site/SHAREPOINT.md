# About this site

This is a **story hub**. Marketing sets a few official storylines; sellers make a personal version of one for each customer and share a single link that plays the story as an animated 3D storyboard.

| Thing | Where |
|---|---|
| Official stories (title, headline, opening, token defaults, sources, status) | Storylines list |
| The scenes of each storyline, in order (scene type, words, numbers, visual data, which scenes sellers may change) | Scenes list |
| One row per customer-storyline version (facts, logo, colors, storyline, look) | Customers list |
| A seller's changes to the official story for one customer | Customer Changes list |
| Marketing's custom looks | Looks list |
| Industry and department words for `{{tokens}}` | Audience Packs list |
| The story player (one page, eight built-in looks plus custom ones) | Site Pages, Storyboard.html |
| The hub home page | Site Pages, Home.html |
| Skills | AgentAssets/Skills |

## Rules for any agent working on this site

- **One customer's version always uses `personalize-story`.** Any request to add a customer, personalize, tailor or make a story or storyboard for a company must load that skill first. Never create a Customers row with only a name.
- **Storylines and scenes use `storyline-designer`.** Drafting, revising or publishing a storyline, or changing an official scene, must load that skill first. Sellers do not change Scenes; they use Customer Changes.
- **Looks use `look-designer`.**
- These are web pages built from list data, not videos. Never make a video or animation file for these requests.
- Never delete Customers, Storylines or Scenes rows that customers use. Use Storylines.Status to retire a storyline and Customers.StoryStatus to mark a customer story Draft. Scenes have no Status field; preserve used rows and coordinate removal with the hub owner.
- Every number in a story needs a source. Never invent customer facts, figures or quotes.
- Links: presenter view `SitePages/Storyboard.html#<customer slug>/edit`; generic preview of a storyline `SitePages/Storyboard.html#~<storyline slug>/edit`; a customer link comes from Copy customer link in the presenter view.
- Customer links embed readable details and scene changes in the URL; do not include confidential content. Changed customer details require a new copied link.
- Official updates reach shared links after a code-capable agent rebuilds and uploads the player and the owner republishes it. Draft preview requires live list results from the HTML host.

## Skills on this site

| Skill | Use it when someone asks to |
|---|---|
| personalize-story | add a customer, personalize or tailor a story for a company, change a customer's look, facts or scenes |
| storyline-designer | draft a storyline from a brief or deck, change an official scene, publish or retire a storyline |
| look-designer | design a look from a brand kit, website or colors, change a custom look |
