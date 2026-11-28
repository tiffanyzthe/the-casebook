<!-- AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use". -->

# Design decisions and deviations

Every place where the build makes a choice the Figma frames or `docs/SPEC.md` don't spell out. Each line says what was chosen and why, so the team can review and defend it (or change it). Newest at the bottom of each section.

## Team decisions (made 2026-11-28)
- **E-book integration: in.** Frame 11 is built as an in-app reader. *Styles* and *Hound* use their public-domain Project Gutenberg texts, bundled with the app. Any other case can load a plain `.txt` file through "Change the source" (kept in IndexedDB, split by chapter headings). EPUB isn't supported, because it would need a zip library the team hasn't agreed on.
- **Book club: option (a).** Pre-loaded club members, each with how far they've read and their own lineup. Your lineup is shared "locked at" your current chapter. A member's lineup stays hidden until your chapter reaches theirs. There's a small club page plus a side-by-side meeting mode. No real backend.
- **Voice transcription: in.** Chrome's Web Speech API transcribes live while you record. It sends audio to Google's servers and needs a connection, so it's an add-on: if it's missing, offline, or fails, the audio is still saved and the transcript stays empty and editable, with a one-line note saying why. Recording itself (MediaRecorder) is fully local.
- **Branching:** for the initial build, phases were committed straight to `main` at Tiffany's request instead of `feat/*` branches.

## Stack
- **TypeScript pinned to 6.0.x.** The newest TypeScript (7.x) isn't supported by `typescript-eslint` yet, and CLAUDE.md requires ESLint.
- **Linting with ESLint, not oxlint.** The current Vite template ships oxlint, but CLAUDE.md requires ESLint + Prettier.
- **Fonts self-hosted** with `@fontsource/*` instead of loading Google Fonts at runtime, so the core app makes no network calls (CLAUDE.md rule 6).

## Visual system
- **Three typefaces, taken from the Figma "Editorial system" frame (94:1418):** Playfair Display (headlines), Newsreader (body, italics, small caps), Courier Prime (stamps and labels).
- **Board paper colours** (Ivory, Parchment, Kraft, Cork, Slate) were sampled from frame 04d, because Figma has no variables for them. Text drawn straight on the board switches to a lighter colour on Slate, and threads use lighter versions there too, so everything stays above 4.5:1. A unit test checks every preset.
- **Clipping states:** the conjecture card's dotted border and aged tint, the unfiled card's dashed border, and the selected state's pin are copied from the Editorial system frame. Each state also has its own label text, so colour is never the only difference.
- **Running head:** the double rule under the masthead is a 2px rule plus a 1px rule, as in the frames.
- **Pop-ups:** the frames show the thread and paper pop-ups as panels attached to the board. These are plain positioned panels that close on Escape or a click outside. Larger forms (Quick Capture, editors) use the native `<dialog>` so focus is trapped and returned.
- **Icons:** the frames use almost no icons (close ×, arrows, a search glyph, a drag grip). These come from `lucide-react`, sized and stroked to sit with the type.

## Data and demo content
- **Book texts** are bundled as chapter JSON in `public/books/`, generated from the Project Gutenberg plain-text files by `scripts/prepare-book.mjs`. The main Gutenberg site was down for maintenance on 2026-11-28, so the files came from the official pglaf.org mirror (same files). Underscore italics are dropped so highlight offsets line up with the text on screen.
- **Additive fields** beyond the CLAUDE.md data model, all defaulted in `src/store/normalize.ts` (persist version 1):
  - Case: medium, mystery type, timeline title and range, board pattern, thread colour, book source, reading position.
  - Evidence: verification (frame 09's "Unverified" stamp), observations (frame 09), page, and a free-text source note for speakers who aren't in the cast (e.g. the chemist's assistant).
  - Connection: source, "what the story says", "my interpretation" (frames 04b/04c).
  - Lineup: margin notes for the devil's advocate answers.
  - New tables: highlights (frame 11), clubs (pre-loaded members), and settings.
- **The lineup follows the cast.** Anyone marked a suspect joins the lineup at the bottom. Changing their role removes them.
- **Lineup history** is snapshotted for the current chapter whenever the reader reorders it, and when they move to a chapter that has no snapshot yet.
- **"Leaves unexplained"** is deterministic. It lists clues filed as fact or testimony, up to the reader's chapter, that another theory cites or that involve this theory's suspect, and that this theory doesn't cite. This reproduces what frame 10 shows.
- **"Does not agree with"** (frame 09) lists accounts that put the same person in a different place at an overlapping time. It's never labelled a contradiction (R7).
- **Styles seed:** the reader is at Chapter 6 of 13 with 35 clues from chapters 1–6. Notes were checked against the text, and a unit test fails if any clue contains quotation marks. Times are minutes from midnight on 17 July, and the "crime window" is the reader's own estimate (8 p.m. to 4 a.m.).
- **Hound seed:** Chapter 4 of 15, with no timed clues, so its timeline shows the designed empty state.
- **Club members** (Priya, Ben, Sofía) are invented first names, not real people.
