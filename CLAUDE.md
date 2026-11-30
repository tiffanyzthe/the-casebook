# The Casebook: project guide for Claude Code

This is the guide Claude Code reads at the start of every session. Read it fully before making changes.
Detailed requirements and acceptance checks are in `docs/SPEC.md`. Design decisions and deviations are logged in `docs/DECISIONS.md`.

## What this is
The Casebook is an iPad app that helps readers of murder mysteries keep track of evidence while they read. It is written in React and ships as a native iPad app through Capacitor (see "Stack"), landscape, at 1194×834 (iPad Pro 11"), the size every Hi-Fi 2 frame is drawn at.
It is the final project for HCI at UPenn (team of 3). It is **not a game**. Critique feedback said the hi-fi looked like a game, so the UI has to read clearly as a reading companion for tracking evidence.

Persona: Charlotte, a college student who reads mysteries in short bursts, paced by her book club. She forgets names between sessions, remembers people by trait ("the nosy cook"), finds note-taking "too much work", and avoids looking things up online because of spoilers.

Core loop: capture a clue in seconds (auto-stamped with the current chapter) → sort it later (Fact / Testimony / Conjecture) → connect it on the board → place it on the timeline → rank suspects and build theories → recap without spoilers before the next session or club meeting.

## Hard rules (from the course brief; breaking these costs grade points)
1. **Design ideas belong to the team.** Build what the Figma Hi-Fi 2 frames and `docs/SPEC.md` describe. Do NOT invent features, screens, flows, or visual styles. If the design is missing a state (empty, error, hover, loading), make the most minimal choice that matches the existing style and add a line to `docs/DECISIONS.md` so the team can review and defend it. If you're unsure, ask in chat rather than guessing.
2. **Credit AI for all code.** Every file you create or substantially rewrite starts with a header comment:
   `// AI-assisted: generated with Claude Code (Claude), reviewed by <teammate>. See README "AI use".`
   (Use the comment syntax that fits the file type. Leave `<teammate>` for the human to fill in, or use the git user name.) Keep the Co-Authored-By trailer on commits.
3. **Everything visible must work.** TAs will use the app themselves and won't follow a script. No dead buttons, no "coming soon", no console errors, no crash on odd input. If a control in the Figma can't be built in time, raise it with the team. Don't ship it fake.
4. **Realistic data.** Seed data uses public-domain mysteries (see "Seed data"). Never paste text from copyrighted books.
5. **Runs on the intended device:** an iPad, as a native app (Capacitor's iOS shell, which renders with WebKit). Design for 1194×834 landscape (iPad Pro 11") using the Figma frames' exact px values, and make sure it still works at 1180×820 (iPad Air). Touch first: no hover-only controls, tap targets of at least 44px, drags start with a press and hold so lists still scroll. It must also stay usable with a hardware keyboard or trackpad. Nothing may scroll sideways.
6. **Fast.** No interaction should take more than about 200ms of perceived wait. No network calls are needed for the core app.

## Stack (decided; don't swap libraries without the team agreeing)
- Vite + React + TypeScript (strict). Node 22.22+ (jsdom, used by the unit tests, needs it).
- Native iPad app: Capacitor (`@capacitor/core`, `@capacitor/ios`, `@capacitor/cli`). `capacitor.config.ts` points it at `dist/`; the Xcode project lives in `ios/` (iPad only, landscape, iOS 16+). Running it needs full Xcode (see README "Run it on iPad").
- Routing: `react-router-dom`.
- State: `zustand` with `persist` middleware (localStorage) for all structured case data. Media blobs (photos, voice notes) go in IndexedDB through `idb-keyval`, and only their ids are stored in zustand.
- Evidence board: `@xyflow/react` (React Flow): custom card nodes, custom labeled edges, drag-from-tray onto the canvas.
- Drag and drop outside the board (sorting columns, suspect lineup, timeline, in-tray to board): `@dnd-kit/core` + `@dnd-kit/sortable`, always with the touch-aware sensors from `src/lib/sensors.ts`. Never use HTML5 drag and drop (`draggable`, `dataTransfer`): iPad web views don't support it reliably.
- Styling: plain CSS Modules + design tokens as CSS custom properties in `src/styles/tokens.css`. No Tailwind, no UI kit. At most **3 typefaces** (critique feedback).
- Icons: use whatever the Figma style guide uses. If it's unclear, use `lucide-react` and log it in DECISIONS.md.
- Voice: `MediaRecorder` API. Photos: `<input type="file" accept="image/*">` plus drag-drop. Live transcription (Web Speech API) is an add-on that isn't available inside the iOS app; the recording is always kept and the transcript stays editable.
- Tests: `vitest` for store logic (especially the spoiler filter). Playwright for smoke tests of the main scenario: the `ipad` project (WebKit, iPad Pro 11 landscape, touch) is the real target; the `chromium` project at the same size is a second check and runs the touch-drag tests.
- ESLint + Prettier (format on save keeps diffs between teammates small).

## Architecture
```
src/
  app/            App shell, router, layout (top bar, case nav, Quick Capture button)
  features/
    home/         Bookshelf, create/open case, reading progress
    capture/      Quick Capture modal (text/photo/voice), in-tray
    sort/         Claims ledger: Fact / Testimony / Conjecture columns
    board/        React Flow evidence board, connection pop-up, background picker
    timeline/     "The Night Of": time-range spans, time scrubber, overlap shading
    cast/         Trait-first character cards, relationships, linked clues
    theories/     Suspect lineup (drag rank), theories, MMO, Make Your Case, devil's advocate
    recap/        Spoiler-safe "Previously on" recap
    club/         Club sharing / meeting mode (scope TBD, see SPEC)
    styleguide/   /styleguide route: the "Hello styles" requirement
  store/          zustand store, types.ts, selectors.ts, seed/
  lib/            media (IndexedDB), time helpers, ids
  styles/         tokens.css, global.css, textures
  components/     shared UI primitives (Button, Card, Modal, Tag, ChapterStamp, EmptyState)
```

### Data model: one source of truth (`src/store/types.ts`)
Every view reads from the same store, so an edit in one place shows up everywhere (tech req 5). Don't copy evidence into per-view state.
- `Case` { id, title, author, chapterLabel ("Chapter" | "Episode"), totalChapters, currentChapter, crimeWindow?: {start,end}, boardBackground, createdAt }
- `Character` { id, caseId, trait (headline, e.g. "the much-younger husband"), name, role: suspect | witness | victim | other, relationships: {toId, label}[], notes, firstChapter }
- `Evidence` { id, caseId, kind: text | photo | voice, body, mediaId?, chapter, category: inbox | fact | testimony | conjecture, saidBy?: characterId, narratorFlag, characterIds[], location?, time?: {start, end} (minutes from a day anchor), createdAt, updatedAt }
- `BoardNode` { id, caseId, ref: {type: evidence | character, id}, x, y }
- `Connection` { id, caseId, sourceNodeId, targetNodeId, label, certainty: confirmed | suspected | testimony }
- `Theory` { id, caseId, title, suspectId, confidence 0–100, motive/means/opportunity: {text, evidenceIds[], status: confirmed | suspected}, supportingEvidenceIds[], argument }
- `Lineup` { caseId, rankedSuspectIds[], history: {chapter, rankedSuspectIds[]}[] }
- Timeline items are **derived** from Evidence that has `time` set. Certainty comes from the evidence category. There's no separate timeline table, so changing a clue's category or time updates the timeline automatically (tech req 7).
- Deleting a clue or character must cascade cleanly: remove its board nodes and connections, and drop it from theories. Never leave orphan references.

### Spoiler safety
All spoiler logic goes through ONE selector, `selectVisibleEvidence(caseId, uptoChapter)` in `selectors.ts`, with unit tests. Recap and club sharing must use it. A clue from a chapter after the one selected must never show up in those views.

## Seed data (realistic user data)
- Case 1 (main demo): Agatha Christie, *The Mysterious Affair at Styles* (1920, public domain in the US). The reader is partway through the book. Seed about 25–35 clues spread across the chapters read so far, in all three categories plus a few still in the inbox, plus 8–10 characters with trait headlines and relationships, a half-built board, timeline items for the night of the murder, a ranked lineup, and two competing theories.
- Case 2: Arthur Conan Doyle, *The Hound of the Baskervilles* (1902, public domain). Earlier in the book and lighter. It exists to prove that cases keep their progress separate.
- Write clues as a reader's short notes in their own words. Never quote passages.
- Include clues from several chapters so moving the chapter back visibly hides later clues in Recap.
- A "Reset demo data" action (in a settings menu, not prominent) restores the seed. It's essential before each demo.

## Conventions
- TypeScript strict, no `any`. Components are function components with hooks.
- Feature code stays inside its feature folder. Shared primitives go in `components/`.
- Changing `store/types.ts` affects everyone: keep changes additive, give new fields default values in the persist `migrate`, bump the persist `version`, and mention it in the PR description.
- Every list or view needs a designed empty state, because a brand-new case has no data.
- Accessibility basics: real buttons, visible focus, labels on inputs, Escape closes modals, color is never the only signal (fact/testimony/conjecture also differ by label or line style).
- Before saying a task is done: run `npm run typecheck && npm run lint && npm test`, then open the page at 1194×834 in WebKit (Playwright's `ipad` project, or the iOS simulator) and check there are no console errors and nothing scrolls sideways.

## Git workflow (3 teammates)
- `main` is always demo-able and auto-deploys. Work on `feat/<area>` branches and merge through small PRs.
- Pull `main` before starting a session. Commit in small, descriptive steps.
- Don't reformat files outside the task, since that causes merge conflicts.

## Commands
- `npm run dev`: local dev server (open it at 1194×834, or in the iPad simulator's Safari)
- `npm run build && npx cap sync ios`: copy the built app into the iOS project
- `npx cap open ios`: open the iPad app in Xcode (then Run)
- `npm run build && npm run preview`: production check
- `npm run typecheck`, `npm run lint`, `npm test`, `npm run e2e`
