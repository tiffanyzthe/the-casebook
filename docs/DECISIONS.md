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
- **Icons:** the frames use almost no icons (close ×, arrows, a search glyph, a drag grip). These come from `lucide-react`, sized and stroked to sit with the type.
