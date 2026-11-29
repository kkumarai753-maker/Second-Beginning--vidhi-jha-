# Second Beginning — homepage preview

A responsive, accessible homepage concept for the women's community founded by Vidhi Jha in Nagpur. Built from the client's supplied logo, programme material, founder biography and community photographs.

## Run

Node.js 20 or newer; no third-party packages or install step are required.

```sh
npm run dev
```

Open the address shown by your development environment (locally, `http://localhost:3000`). Set `PORT` if another port is needed.

```sh
npm run build
```

The build validates local assets, image descriptions, section targets, duplicate IDs, JavaScript syntax and deployment configuration, and runs six enquiry-link and filter tests. Static output is already in `dist/`.

## Deploy

Import `kkumarai753-maker/Second-Beginning--vidhi-jha-` into the intended Vercel team. The checked-in `vercel.json` selects **Other / static**, runs `npm run build`, and serves `dist/`.

This is a **client-review preview**. Both HTML metadata and deployment response headers currently request `noindex, nofollow`. Remove both only when the client approves a public launch. Do not introduce a custom domain or change deployment protection without the owner's instruction.

## Included

- One responsive homepage, with Vidhi Jha featured in the hero.
- Original navy-and-gold SB logo, with its wording and colours unchanged.
- Community story, four experience themes, real event photographs, past programme highlights, founder introduction, FAQ and contact options.
- Mobile navigation, clickable experience details, accessible photo dialogs, a click-open category filter, keyword search, result counts and reset controls.
- Floating and contact-section WhatsApp links use the brochure number, +91 93090 19127.
- The enquiry dialog prepares a WhatsApp or email draft with the visitor’s selected interest and optional name. It does not send messages, claim a registration, or save personal information.
- A simple privacy page reflecting the implemented behaviour.
- A minimal local preview server and source validation command.

## Content and media

`docs/project-brief.md` records confirmed facts, source decisions, design rationale and questions for the client. `docs/asset-provenance.md` maps public media to the supplied references.

The founder portrait is AI-assisted, derived from the photo explicitly labelled **Vidhi Jha** in the supplied biography. Her approval of the likeness is needed before a final brand launch. Community photographs are originals; no synthetic crowd or invented testimonial is used.

Source materials with private personal addresses or unrelated biographies are intentionally not in this public repository. The full reference archive belongs in the client's private project handoff.

## Editing

| File | Purpose |
| --- | --- |
| `dist/index.html` | Homepage copy, section order, contact details and semantic markup |
| `dist/styles.css` | Layout, navy/gold palette, typography and responsive breakpoints |
| `dist/app.js` | Navigation, experience and enquiry dialogs, photo viewer and gallery filters |
| `dist/site-utils.js` | Contact destinations, encoded enquiry links and category/search matching |
| `tests/site-utils.test.mjs` | Enquiry encoding, destination and combined-filter tests |
| `dist/privacy.html` | Privacy information |
| `dist/assets/` | Published website media |
| `scripts/check.mjs` | Asset/link/syntax validation |
| `vercel.json` | Static deployment and preview indexing configuration |

Before launch, confirm the contact details, eligibility, membership process, fee structure, upcoming calendar and final image permissions with Vidhi ji. Do not replace these with Sunrise Tech Origin's contact details: the two brands are distinct.
