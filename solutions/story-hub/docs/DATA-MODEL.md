# Data model

Six lists, plus the AgentAssets library for the skills. Internal names are what the skills and the player use.

## Storylines

Official stories from marketing. One row per storyline; its scenes live in Scenes.

| Column | Internal name | Type | Choices |
|---|---|---|---|
| Storyline | Title | Text | |
| Slug | Slug | Text |  |
| Status | Status | Choice | Official, Draft, Retired |
| Version | Version | Text |  |
| Owner | Owner | Text |  |
| Product | Product | Text |  |
| Product icon | ProductIcon | Choice | Story Hub, None |
| Seller name | SellerName | Text |  |
| Description | Description | Note |  |
| Headline line 1 | HeadlineLine1 | Text |  |
| Headline line 2 | HeadlineLine2 | Text |  |
| Lede | Lede | Note |  |
| Opening narration | OpeningNarration | Note |  |
| Generic name | GenericName | Text |  |
| Default look | DefaultLook | Text |  |
| Token defaults | Defaults | Note |  |
| Summary | Summary | Note |  |
| Sources | Sources | Note |  |
| Disclaimer | Disclaimer | Note |  |
| Notes | Notes | Note |  |
| Public link | PublicUrl | Text |  |
| Intro video title | IntroVideoTitle | Text |  |
| Intro video link | IntroVideoUrl | Text |  |
| Storyline color | Color | Text | Hex colour for the storyline's band and chips on the home page (e.g. `#FF513D`). Empty uses a built-in palette. |
| World | World | Choice | City, Network |
| World settings | WorldSettings | Note |  |
| Hero images | HeroImages | Note |  |

## Scenes

The scenes of each storyline, in order. Sellers can change scenes marked Seller editable.

| Column | Internal name | Type | Choices |
|---|---|---|---|
| Scene | Title | Text | |
| Storyline | Storyline | Text |  |
| Scene key | SceneKey | Text |  |
| Order | SceneOrder | Number |  |
| Scene type | SceneType | Choice | Big numbers, Messy pile, Sorted columns, Before and after, Make something, Flow with checkpoints, Hub and spokes, Page assembles, Network, Shield, Three stages, Choices |
| Kicker | Kicker | Text |  |
| Heading | Heading | Note |  |
| Body | Body | Note |  |
| Narration | Narration | Note |  |
| Stat 1 value | Stat1Value | Text |  |
| Stat 1 label | Stat1Label | Text |  |
| Stat 2 value | Stat2Value | Text |  |
| Stat 2 label | Stat2Label | Text |  |
| Source | Source | Note |  |
| Visual data | Visual | Note |  |
| Product screen | Screen | Choice | None, Document library, Assistant chat, Approval, Knowledge base, Live page, Image, Recovery console, Recovery preview |
| Screen image | ScreenImage | Text |  |
| Accent | Accent | Text |  |
| Link text | LinkText | Text |  |
| Link | LinkUrl | Text |  |
| Seller editable | SellerEditable | Boolean |  |
| Optional | Optional | Boolean |  |
| File caption | FileCaption | Text |  |
| Camera | Camera | Choice | Auto, Aerial, Street, Follow, Orbit |
| Beat | Beat | Text |  |

## Customers

One row per customer story: a few facts, a logo, the storyline and the look.

| Column | Internal name | Type | Choices |
|---|---|---|---|
| Customer | Title | Text | |
| Slug | Slug | Text |  |
| Short name | ShortName | Text |  |
| Storyline | Storyline | Text |  |
| Industry | Industry | Text |  |
| Department | Department | Text |  |
| Priority | Priority | Note |  |
| Pain | Pain | Note |  |
| Goal | Goal | Note |  |
| Brand color | BrandColor | Text |  |
| Accent color | AccentColor | Text |  |
| Hook line | HookLine | Note |  |
| Close line | CloseLine | Note |  |
| Story status | StoryStatus | Choice | Draft, Ready, Shared |
| Logo | Logo | Note |  |
| Look | StoryStyle | Text |  |
| Owner | Owner | Text |  |
| Website | Website | Text |  |
| Headquarters | Headquarters | Text |  |
| Company size | CompanySize | Text |  |
| Sources | Sources | Note |  |
| Research notes | ResearchNotes | Note |  |
| Story file | StoryFile | Text |  |
| World settings | WorldSettings | Note |  |

## Customer Changes

A seller's changes to the official story for one customer. Everything not changed here follows marketing's latest version.

| Column | Internal name | Type | Choices |
|---|---|---|---|
| Change | Title | Text | |
| Customer | Customer | Text |  |
| Storyline | Storyline | Text |  |
| Scene key | SceneKey | Text |  |
| Change | Change | Choice | Rewrite, Hide, Add after |
| Scene type | SceneType | Choice | Big numbers, Messy pile, Sorted columns, Before and after, Make something, Flow with checkpoints, Hub and spokes, Page assembles, Network, Shield, Three stages, Choices |
| Kicker | Kicker | Text |  |
| Heading | Heading | Note |  |
| Body | Body | Note |  |
| Narration | Narration | Note |  |
| Stat 1 value | Stat1Value | Text |  |
| Stat 1 label | Stat1Label | Text |  |
| Visual data | Visual | Note |  |
| Reason | Reason | Note |  |

## Looks

Every look in the story player: full looks (settings and styles), variations of a look (colours, font, city style), and the shared styles they build on.

| Column | Internal name | Type | Choices |
|---|---|---|---|
| Look | Title | Text | |
| Key | Key | Text |  |
| Base look | BaseLook | Choice | Signature, Aurora, Atmospheric Precision, Exuberant Expression, Interactive Systems, Typographic Impact, Controlled Disruption, Geometric Wit |
| Variation background | Background | Text |  |
| Variation accent 1 | Accent1 | Text |  |
| Variation accent 2 | Accent2 | Text |  |
| Variation accent 3 | Accent3 | Text |  |
| Variation accent 4 | Accent4 | Text |  |
| Heading font | HeadingFont | Choice | Default, Serif, Condensed, Rounded, Mono |
| Notes | Notes | Note |  |
| Look type | LookType | Choice | Variation, Full look, Shared styles |
| Menu note | MenuNote | Text |  |
| Scheme | Scheme | Choice | Dark, Light |
| Shared styles | SharedStyles | Choice | Presentation, Signature |
| Colors | Swatch | Text |  |
| City style | CityStyle | Choice | Auto, Night city, Architect's model, Poster |
| Building color | BuildingColor | Text |  |
| Theme settings | ThemeSettings | Note |  |
| Styles | Styles | Note |  |
| Sort order | SortOrder | Number |  |
| Hide from menu | HideFromMenu | Boolean |  |

## Audience Packs

Words for an industry or a department, used by every storyline's {{tokens}}.

| Column | Internal name | Type | Choices |
|---|---|---|---|
| Audience | Title | Text | |
| Pack type | PackType | Choice | Industry, Department |
| Focus function | FocusFunction | Text |  |
| Content types | ContentTypes | Note |  |
| Messy files | MessyFiles | Note |  |
| Knowledge example | KnowledgeExample | Note |  |
| Publish example | PublishExample | Note |  |
| Prompt | Prompt | Note |  |
| Automate example | AutomateExample | Note |  |
| Phrases | Phrases | Note |  |
| Storyline | Storyline | Text |  |
| World settings | WorldSettings | Note |  |
