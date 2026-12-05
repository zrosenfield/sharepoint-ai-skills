# Scene types

Every scene is one of twelve types. All scenes play inside one 3D city built from the customer's data (their departments, brand colour and logo); the type picks what the city does and where the camera goes, and what each scene changes stays for the rest of the story. The words come from the scene's Kicker, Heading, Body, Narration and stats. **Visual data** is plain text, one item per line: `a | b | c` rows, plus `name: value` settings where listed. Leave it empty to use the type's defaults.

| Scene type | What the viewer sees | Good for | Visual data (one per line) | Product screen that fits |
|---|---|---|---|---|
| Big numbers | The customer's city at dusk, districts lighting up one by one, with up to three numbers over the rooftops | Scale, context, "here's the world today" | `120 \| fictional sample files` (value \| label), up to 3 | None |
| Messy pile | The city in fog: tangled wires, jammed red traffic and red buildings labelled with messy file names | The problem, risk, chaos | file names, one per line (up to 4); `alert: Overshared` (red label; empty hides it) | None |
| Sorted columns | A scan sweeps the city and each district lights up in its colour, labelled | Organizing, classifying, enriching | tower names, one per line (up to 6); default: the first Before and after scene's rows | Document library |
| Before and after | New storeys grow on each district's tallest building, labelled with before and after | Measured improvement, proof | `Legal \| 67 \| 89` (name \| before \| after), up to 6; `axis: Answer quality score`; optional `min:`/`max:` (default 50-100 when values fit, else 0-auto) | None |
| Make something | The camera dives to one building; the prompt floats above it | Creating, everyday productivity | `prompt: Pull together ...`; then up to 3 output names (`Doc`, `Deck`, `Live page`) | Assistant chat |
| Flow with checkpoints | A rail line circles the city through four checkpoint stations that turn green as trains pass | Process automation, approvals, speed | `step: Intake` x4; then `Label \| before \| after \| before label \| after label` x2 (numbers in the same unit) | Approval |
| Hub and spokes | Rings of light (a library) circle the hub tower; sources and outputs labelled on the districts | Knowledge, single source of truth, integration | `in: Files` x3, `out: People` x3, `center: Knowledge base`, `page: Overview` (up to 7) | Knowledge base |
| Page assembles | One copy at the hub with live links to pages on the rooftops; updates pulse out to all at once | Publishing, reporting, communication | none | Live page |
| Network | Drones fly between districts; the nodes are labelled over them | Platform, ecosystem, "works everywhere" | `center: Name \| subtitle`; then `Node \| subtitle` per line | None |
| Shield | A gold dome closes over the city, with up to four labels | Trust, security, governance, compliance | up to 4 labels | None |
| Three stages | A road out of the city through three gantries to a Frontier tower with the customer's logo | Journey, roadmap, ROI, maturity | `Stage \| note`, exactly 3 | None |
| Choices | A wide shot of the whole changed city and the Frontier tower; the doors are buttons in the text panel | Call to action, next steps, "pick a path" | `Label \| link \| #color`, up to 4 | None |

## Rules for good scenes

- One idea per scene. Heading under 10 words; Body one or two sentences, under 45 words.
- Every number needs a Source. Never invent figures; if the brief has no proof point, use Big numbers or Shield with words, not numbers.
- Narration is what the voice says: the heading and body as natural speech, under 60 words.
- Use `{{tokens}}` where a customer's words make the scene theirs: `{{short}}`, `{{customer}}`, `{{priority}}`, `{{pain}}`, `{{goal}}`, `{{hook}}`, `{{close}}`, `{{industry}}`, `{{department}}`, plus any Audience Packs column (`{{contentTypes}}`, `{{prompt}}`, `{{knowledgeExample}}`, `{{publishExample}}`, `{{automateExample}}`) and anything in the storyline's Token defaults. Give every token you use a default in Token defaults (`name: words`).
- A storyline is 8 to 12 scenes: context, problem, the turn, proof, three or four "what you can do" scenes, trust, the path, the call to action.
- Mark **Seller editable** on scenes where a customer's facts make the biggest difference (usually context, problem, the "what you can do" scenes and the call to action). Mark **Optional** on scenes a seller may leave out for some audiences.
- Product screen: `Image` shows a screenshot from Screen image (a link to an image in this site, or a data URI); the other screens are illustrative mock-ups built into the player and illustrate fictional workflows, not vendor products. Use `None` when unsure.
