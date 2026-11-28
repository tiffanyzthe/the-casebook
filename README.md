<!-- AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use". -->

# The Casebook

An evidence notebook for readers of murder mysteries. Capture a clue in seconds while you read (it's stamped with the chapter automatically), sort it later into fact, testimony or conjecture, connect it on a board, place it on a timeline of the night of the murder, rank your suspects, and read a spoiler-safe recap before your next session or book-club meeting.

Final project for HCI at UPenn (team of 3). It is a reading companion, not a game.

- Product spec and acceptance checks: [`docs/SPEC.md`](docs/SPEC.md)
- Design decisions and deviations: [`docs/DECISIONS.md`](docs/DECISIONS.md)
- Project guide for Claude Code: [`CLAUDE.md`](CLAUDE.md)
- Hi-fi frames: Figma page "Hifi 2", PNG exports in `design/hifi/`

## Setup

Requires Node 20 or newer.

```sh
npm install
npx playwright install chromium   # once, for the e2e tests
npm run dev                       # http://localhost:5173
```

Use desktop Chrome. The app is designed for 1440×900 and works at 1280×800.

All data stays in your browser: case data in `localStorage`, photos and voice notes in IndexedDB. To restore the demo cases, open **Settings → Reset demo data** on the front page.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Local dev server |
| `npm run build` / `npm run preview` | Production build and a local preview of it |
| `npm run typecheck` | TypeScript (strict) |
| `npm run lint` | ESLint |
| `npm test` | Vitest unit tests (store logic, spoiler filter, cascades) |
| `npm run e2e` | Playwright: every screen at both sizes, plus the main demo scenario |
| `npm run format` | Prettier |

## AI use

This app's code was written with **Claude Code** (Anthropic's Claude), directed and reviewed by the team.

- Every file Claude Code created or substantially rewrote starts with a header comment: `AI-assisted: generated with Claude Code (Claude), reviewed by <teammate>. See README "AI use".` JSON files can't hold comments, so config files such as `package.json` and `tsconfig*.json` are covered by this note instead.
- Commits made with Claude Code carry a `Co-Authored-By: Claude` trailer.
- The prompts we gave Claude Code are logged in [`docs/AI_PROMPTS.md`](docs/AI_PROMPTS.md).
- The design (Figma Hi-Fi 2 frames, features and flows) is the team's own work. Where a frame didn't specify something (an empty state, a pop-up nobody drew), Claude Code made the most minimal choice in the existing style and logged it in [`docs/DECISIONS.md`](docs/DECISIONS.md) for the team to review.
- No AI runs inside the app. "Make your case", the devil's advocate prompt and the recap are deterministic.

## Credits

- Book texts: *The Mysterious Affair at Styles* by Agatha Christie (1920) and *The Hound of the Baskervilles* by Arthur Conan Doyle (1902), both public domain in the United States, from Project Gutenberg (eBooks #863 and #2852). The Project Gutenberg header and licence text were removed, as the licence allows when the trademark isn't used.
- Demo clues are short reader's notes written in our own words. They don't quote the books.
- Typefaces (SIL Open Font License, self-hosted through Fontsource): Playfair Display, Newsreader, Courier Prime.
- Icons: [Lucide](https://lucide.dev) (ISC licence).
- Evidence board built with [React Flow](https://reactflow.dev) (MIT); drag and drop with [dnd kit](https://dndkit.com) (MIT).
