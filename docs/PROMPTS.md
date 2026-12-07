# Prompt playbook for Claude Code

Paste these in order. Run **one prompt per session**, and type `/clear` between features so context stays fresh.
Start big prompts in **Plan mode** (press Shift+Tab until it says "plan mode"), read the plan, then approve it.
Log any prompt you change in `docs/AI_PROMPTS.md` (kept out of git; it feeds the synopsis, which must list every AI prompt with what it was used for).

---

## 0 · Scaffold (one person, once)
```
Read CLAUDE.md and docs/SPEC.md. Scaffold the project in this repo exactly as CLAUDE.md
describes: Vite + React + TS strict, react-router-dom, zustand (persist), idb-keyval,
@xyflow/react, @dnd-kit/core + sortable, vitest, Playwright, ESLint + Prettier.
Add npm scripts: dev, build, preview, typecheck, lint, test, e2e.
Create the folder structure from CLAUDE.md with placeholder routes for every screen,
a README with setup steps and an "AI use" section, docs/DECISIONS.md, docs/AI_PROMPTS.md,
and a GitHub Actions workflow that runs typecheck, lint, test, and build on PRs.
Don't build features yet. Confirm `npm run dev` works and commit.
```

## 1 · Design tokens + style guide (R2), from Figma
```
Use the Figma MCP. Pull variables/styles and screenshots from the Hi-Fi 2 page:
<paste style-guide frame link, or point to design/hifi/*.png>
Build src/styles/tokens.css (colors, max 3 typefaces with weights, spacing, radii,
shadows, paper textures) and the shared primitives in src/components (Button, Card in
fact/testimony/conjecture/selected states, Tag, ChapterStamp, Modal, EmptyState).
Then build the /styleguide route showing every element (R2 in SPEC), including connection
line styles and the board-background presets with contrast checked. Match Figma closely.
Compare your render to the Figma screenshot and fix differences. Log anything you had
to guess in DECISIONS.md.
```

## 2 · Data layer + seed data (blocks everyone; do this first)
```
Implement src/store from the data model in CLAUDE.md: types.ts, the zustand store with
persist (versioned, with migrate), actions for every entity including cascading deletes,
selectors.ts with selectVisibleEvidence, media helpers in lib/ for IndexedDB, and a
"Reset demo data" action. Write vitest tests for the spoiler selector, cascades, and
case isolation. Then write seed data for the two public-domain cases as described in
CLAUDE.md: realistic reader notes in their own words, no quotes. Everything must pass
typecheck and tests. Commit.
```

## 3 · App shell + Home (R1, R6 part)
```
Figma frames: <home link> <nav/shell link>
Build the app shell (top nav between case views, case title + chapter control, persistent
Quick Capture button) and the Home bookshelf: open a case, create a case (modal with
validation), reading progress, set the current chapter. Address critique point 1: it
must read clearly as an evidence tracker for mystery readers, not a game.
Match Figma. Check it in the browser at 1440×900 and 1280×800.
```

---
Now split up. Each teammate takes a branch: `git checkout -b feat/<area>`.
Suggested split: **A** Board + Timeline · **B** Capture + Sort + Cast · **C** Theories + Recap + Club.

## 4 · Quick Capture + in-tray (R4)
```
Figma frames: <capture link>
Build Quick Capture per SPEC R4: text, photo (picker + drag-drop with preview), voice
(MediaRecorder record/stop/playback/re-record, mic-denied state), auto chapter stamp,
optional person/time/location, then save to the in-tray. Works from every screen.
Store blobs in IndexedDB. Add a Playwright test that captures a text clue and sees it
in the in-tray.
```

## 5 · Sort / claims ledger (R5)
```
Figma frames: <sort link>
Build the in-tray → Fact / Testimony / Conjecture drag-and-drop with @dnd-kit, plus
keyboard and menu alternatives. Edit a clue (category, said-by, narrator flag, time,
location). Show that changes appear on the board, timeline, cast, and theories without
a reload (they all read the same store).
```

## 6 · Evidence board (R3), the hardest one, so use Plan mode
```
Figma frames: <board link> <connection pop-up link>
Build the board with @xyflow/react per SPEC R3: custom evidence and character card nodes
using our Card component, drag from the in-tray onto the canvas (screenToFlowPosition),
persistent positions, an obvious way to create a connection (visible handles plus a
"Connect" mode and a first-use hint, per critique 7), custom edges with label and a line
style per certainty, and clicking an edge opens a pop-up modal (critique 2) to edit or
delete it. Add a background color picker (critique 6). Zoom/pan controls. Write a
Playwright test for drag-in, connect, edit, and delete.
```

## 7 · Cast (R5)
```
Figma frames: <cast link>
Trait-first character cards (trait headline, name underneath), relationships listed in
words, role, notes, and all linked clues pulled from the store. Add/edit/delete a
character with cascading cleanup.
```

## 8 · Timeline: The Night Of (R7)
```
Figma frames: <timeline link>
Derive timeline spans from evidence with a time range, rows by character (toggle:
location). Facts vs. claims visibly distinct. A draggable time scrubber: picking a time
lists who was where plus the relevant clues. Shade alibi overlap with the crime window
without labeling it a contradiction. Editing a span opens the clue editor.
```

## 9 · Theories + lineup (R8)
```
Figma frames: <theories link>
Drag-rank lineup (save a history snapshot per chapter), multiple independent theories,
MMO slots filled from case evidence with confirmed/suspected status, confidence, and
supporting evidence picker. "Make your case": deterministic, assembles the reader's
argument with cited clues and lists the case's clues the theory doesn't cite yet. The
devil's advocate prompt uses the reader's #2 suspect. No AI, never hints at the answer.
```

## 10 · Recap + Club (R6, plus the club option the team chose)
```
Figma frames: <recap link> <club link>
Spoiler-safe recap built only from selectVisibleEvidence, groupable by character / time
/ place, with an "as of chapter" control. Club: implement option <a or b> from SPEC
"Open decisions".
```

---

## 11 · Integration pass (after merging everything)
```
Merge-check: read every feature, make sure they all use the shared store and
components, and remove duplicate state. Run the full main scenario in SPEC end to end
in the browser and fix every break.
```

## 12 · "Hostile TA" QA pass (run this at least twice)
```
Act as a TA who has never seen this app and won't follow our script. Use the Playwright
MCP to click every control on every screen at 1440×900 and 1280×800. Try: empty
inputs, very long text, deleting a clue that's on the board / in a theory / on the
timeline, a refresh mid-flow, switching cases quickly, a brand-new empty case, denying
the mic, a huge photo, a chapter set to 1 and to the last chapter. Log each bug in
docs/QA.md with repro steps, then fix them one by one, re-test, and check the console
is clean.
```

## 13 · Figma fidelity pass
```
For each screen, take a screenshot of our running app and compare it with the Figma
frame (Figma MCP get_screenshot). List the differences in spacing, type, color, and
hierarchy, then fix them. Max 3 typefaces. Don't change the design itself.
```

## 14 · Demo prep
```
Make sure "Reset demo data" restores the main scenario. Build, then deploy to Vercel
(or Cloudflare Pages) from main. Write a 3-minute demo script in docs/DEMO.md that
follows the SPEC scenario, plus a list of the design decisions with the research
finding behind each, so we can defend them.
```
