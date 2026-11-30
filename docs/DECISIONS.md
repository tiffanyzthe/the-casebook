<!-- AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use". -->

# Design decisions and deviations

Every place where the build makes a choice the Figma frames or `docs/SPEC.md` don't spell out. Each line says what was chosen and why, so the team can review and defend it (or change it). Newest at the bottom of each section.

## Shared (whole team)

### Team decisions (made 2026-11-28)
- **E-book integration: in.** Frame 11 is built as an in-app reader. *Styles* and *Hound* use their public-domain Project Gutenberg texts, bundled with the app. Any other case can load a plain `.txt` file through "Change the source" (kept in IndexedDB, split by chapter headings). EPUB isn't supported, because it would need a zip library the team hasn't agreed on.
- **Book club: option (a).** Pre-loaded club members, each with how far they've read and their own lineup. Your lineup is shared "locked at" your current chapter. A member's lineup stays hidden until your chapter reaches theirs. There's a small club page plus a side-by-side meeting mode. No real backend.
- **Voice transcription: in.** Chrome's Web Speech API transcribes live while you record. It sends audio to Google's servers and needs a connection, so it's an add-on: if it's missing, offline, or fails, the audio is still saved and the transcript stays empty and editable, with a one-line note saying why. Recording itself (MediaRecorder) is fully local.
- **Branching:** for the initial build, phases were committed straight to `main` at Tiffany's request instead of `feat/*` branches.

### Stack
- **TypeScript pinned to 6.0.x.** The newest TypeScript (7.x) isn't supported by `typescript-eslint` yet, and CLAUDE.md requires ESLint.
- **Linting with ESLint, not oxlint.** The current Vite template ships oxlint, but CLAUDE.md requires ESLint + Prettier.
- **Fonts self-hosted** with `@fontsource/*` instead of loading Google Fonts at runtime, so the core app makes no network calls (CLAUDE.md rule 6).

## Home (Tiffany)
- **Front page:**
  - The lead story is the most recently opened case.
  - Its standfirst is the latest fact up to the current chapter.
  - The two-column paragraph is built from a fixed template: notes, people, theories, the top suspect, the latest unverified testimony, and the in-tray count.
  - Numbers up to twenty are spelled out, newspaper style.
- **Front page shelves** (All, Novels, Television, Video games, Podcasts, True cases) filter by medium. An empty shelf shows an empty state.
- **"Search the archive"** opens an inline search over titles, authors, and the cast's names and traits. Escape or Done closes it.

## New case (Tiffany)
- **New case asks for an author** (R6 requires title, author and chapter count). Frame 02 has no author field, so a plain "Author" field sits under the particulars. For non-book media it reads "By (writer, studio or host)" and is optional.
- **Media and chapter words:** television and podcasts count in episodes. Books, games and real-life cases count in chapters. The "as far as" verb follows the medium (read, watched, played, listened, followed).
- **Mystery type vocabulary** (frame 02's side panel): the preview lists only the words that change. Frame 02's example names the missing person ("Nora"), but the form doesn't ask for a victim's name, so Casebook says "they". A non-murder type also renames the timeline (e.g. "The day they vanished").
- **After filing a case** the reader lands on its Board, which is also where a case opens by default. The frame doesn't specify a destination.

## Board (Tiffany)
- **Board paper colours** (Ivory, Parchment, Kraft, Cork, Slate) were sampled from frame 04d, because Figma has no variables for them. Text drawn straight on the board switches to a lighter colour on Slate, and threads use lighter versions there too, so everything stays above 4.5:1. A unit test checks every preset.
- **The board's in-tray** lists every clue and every person not yet pinned, in any category (frame 04 shows a filed testimony there). Order: newest first, oldest first, or by chapter.
- **The dashed slot at the top of the board's in-tray** (empty in frame 04) is where you drop a card to take it off the board. It says so in small italic. The Delete key also removes a selected card from the board. The clue itself is never deleted from the board.
- **Pin to the board / Take it off the board** in the clue and person editors is the keyboard alternative to dragging. The card goes to a clear spot.
- **Drawing a thread:**
  - In Move mode, hovering a card shows its ○ handle with "Drag from here to connect".
  - In Draw thread mode, the whole card starts a thread and cards don't move.
  - While a thread is being drawn, letting go anywhere on another card connects it, with the 04a tooltip.
- **New-thread verbs** are suggested by the kinds of cards being joined (person→clue: found, hid, wrote, mentioned, lied about; person→person: argued with, married to, vouches for, accuses, was seen with; and so on). The source defaults to the current chapter.
- **A suspected thread with no label** shows "?" (like "WROTE?" in frame 04). Thread labels sit above cards so they can always be clicked.
- **Arrange (Person / Chapter / Type)** sorts the cards into columns by that key and saves the positions. Underlining shows the last arrangement used. Dragging cards afterwards is still free.
- **"Use this paper for every case"** applies the current paper, pattern and thread colour to every case and makes them the default for new ones. Unticking it clears the default.
- **React Flow's attribution badge is hidden** (`proOptions.hideAttribution`), which is allowed for non-commercial projects. React Flow is credited in the README instead.
- **Pan and zoom:** scroll to zoom and drag the empty board to pan (React Flow defaults). No zoom buttons were added, because the frame has none.

## Style guide (Tiffany)
- **Three typefaces, taken from the Figma "Editorial system" frame (94:1418):** Playfair Display (headlines), Newsreader (body, italics, small caps), Courier Prime (stamps and labels).
- **Clipping states:** the conjecture card's dotted border and aged tint, the unfiled card's dashed border, and the selected state's pin are copied from the Editorial system frame. Each state also has its own label text, so colour is never the only difference.
- **Pop-ups:** the frames show the thread and paper pop-ups as panels attached to the board. These are plain positioned panels that close on Escape or a click outside. Larger forms (Quick Capture, editors) use the native `<dialog>` so focus is trapped and returned.
- **Icons:** the frames use almost no icons (close ×, arrows, a search glyph, a drag grip). These come from `lucide-react`, sized and stroked to sit with the type.

## Store and demo data (Tiffany)
- **Additive fields** beyond the CLAUDE.md data model, all defaulted in `src/store/normalize.ts` (persist version 1):
  - Case: medium, mystery type, timeline title and range, board pattern, thread colour, book source, reading position.
  - Evidence: verification (frame 09's "Unverified" stamp), observations (frame 09), page, and a free-text source note for speakers who aren't in the cast (e.g. the chemist's assistant).
  - Connection: source, "what the story says", "my interpretation" (frames 04b/04c).
  - Lineup: margin notes for the devil's advocate answers.
  - New tables: highlights (frame 11), clubs (pre-loaded members), and settings.
- **The lineup follows the cast.** Anyone marked a suspect joins the lineup at the bottom. Changing their role removes them.
- **Lineup history** is snapshotted for the current chapter whenever the reader reorders it, and when they move to a chapter that has no snapshot yet.
- **Styles seed:** the reader is at Chapter 6 of 13 with 35 clues from chapters 1–6. Notes were checked against the text, and a unit test fails if any clue contains quotation marks. Times are minutes from midnight on 17 July, and the "crime window" is the reader's own estimate (8:45 p.m., when Emily went up to bed, to 4 a.m.).
- **Hound seed:** Chapter 4 of 15, with no timed clues, so its timeline shows the designed empty state.

## App shell (Tiffany)
- **Running head:** the double rule under the masthead is a 2px rule plus a 1px rule, as in the frames.
- **"Read to CHAPTER VI of XIII"** is a native select in the running head (keyboard friendly). Chapter numbers use roman numerals as in the frames.
- **Screens load on demand** (code-split routes), so the front page doesn't wait for the board library.

## Settings (Tiffany)
- **Settings** is a small menu at the right of the dateline, not prominent, as CLAUDE.md asks. It holds "Reset demo data…" (with a confirmation), "Delete" for the current case (with a confirmation), and a link to the style guide.

## Quick Capture (Hemosoo)
- **Quick Capture:**
  - Opened by the "+ Capture" button on every case screen, or the C key when you're not typing.
  - "File as" is optional (nothing ticked means unsorted), and the clip always lands in the in-tray.
  - "Said by" can add "Someone new…" (name + trait), who joins the cast as a witness.
  - "When, in the story" offers 15-minute steps from noon to 6 a.m., with an optional "Until".
  - "Where" is optional.
  - People named in the note (by first name, full name or trait) are linked automatically, and can be edited later in the clue editor.
- **Voice notes:** Record, Stop, playback, Re-record. The waveform comes from the live microphone level. A blocked microphone shows an explanation and a "Write it instead" link.
- **Photos:** file picker or drag and drop, with a preview. Non-images are refused with a message. Photos over 3 MB are scaled to 2000px JPEG before saving so the app stays fast.
- **Clue editor** (no frame): a modal in the Quick Capture style, opened from any clipping, for every field on a clue plus observations and delete (with a confirmation that names what else it removes).

## Sorting (Hemosoo)
- **Sorting from the keyboard:** a clipping takes focus. Enter opens it (file it from the "Filed as" choice in the editor) and Space picks it up to drag with the arrow keys. No extra buttons were added to the cards.
- **Sort order** (Chapter / Person / Newest) applies to the in-tray and to every column. Columns have no hand-ordering, because the frame shows none.

## Cast (Hemosoo)
- **Character editor** (no frame): the same style. The trait is the headline field, then name, role, first chapter, notes, and relationships in the reader's own words.
- **Cast stamps:** "Suspect no. N" follows the lineup rank. Witnesses get a forest "Witness" stamp and victims an ink "Victim" stamp. Others get none. The top suspect's card carries the red left rule (frame 07). "Key figures" means victims plus anyone marked "key figure".
- **"Open →" on a person** (no frame) opens a panel with their relationships in words, in both directions, plus notes and every linked clue (said by them or naming them), each of which opens the clue editor. Edit and "Pin to the board" are there too.

## The Book (Hemosoo)
- **Book texts** are bundled as chapter JSON in `public/books/`, generated from the Project Gutenberg plain-text files by `scripts/prepare-book.mjs`. The main Gutenberg site was down for maintenance on 2026-11-28, so the files came from the official pglaf.org mirror (same files). Underscore italics are dropped so highlight offsets line up with the text on screen.
- **The Book tab keeps its name for every medium.** For a TV or podcast case it shows the "link a text" empty state (a transcript can be loaded as `.txt`).
- **The Book:**
  - Pages are about 800 characters of the chapter (whole paragraphs, never split), numbered through the whole book. That keeps a page and its page-turn footer on screen at the frame size (1194×834), like frame 11. Sizes follow frame 11 in Figma px (the PNG export is 2×). A very long paragraph can still make one page scroll.
  - The chapter name at the top is a menu for jumping chapters.
  - Reading past your current chapter asks first, because it moves your place (and so the spoiler line) forward.
  - "Highlight" makes a hunch-coloured mark. "Add a note" puts a numbered note in the margin.
  - "Clip as evidence" files the selected passage as a clue with the chapter and page, guessing "said by" from the first cast name in the paragraph (editable later).
  - Clicking a mark lets you change its kind or remove it.
  - "Open them on the board" pins the chapter's clips to the board.
  - Selections spanning paragraphs are clipped to the first paragraph.
  - Keyboard users can still capture from the book via Quick Capture, because a browser can't select text in a non-editable page from the keyboard.
  - Overlapping marks: where a new mark overlaps an older one, the newer one shows on top, so every mark stays at least partly visible (the frame shows no overlaps). The margin number sits at the end of the mark's visible part.
  - Escape closes the selection toolbar and the mark bar.
  - A `?chapter=` link past your current chapter (only possible by typing it) is ignored and the book opens at your saved place. Reading ahead only happens through the "Mark as reached?" prompt.
  - On the first and last page, the disabled page-turn button shows just the arrow, with no page number.
  - Removed "As a clipping instead" from the margin-note form. Phase 1 added it, but it isn't in frame 11. Quick Capture is still one click away for a clipping.
  - The "Linked e-book" text says "Imported e-book (Project Gutenberg eBook #N)" for the bundled books, following the team vote (no real syncing).

## Timeline (Brianna)
- **"Does not agree with"** (frame 09) lists accounts that put the same person in a different place at an overlapping time. It's never labelled a contradiction (R7).
- **Timeline rows** are people. A clue naming several people appears on each of their rows, and clues naming nobody sit on a "Not tied to anyone" row. A span's label is its place plus "— per <speaker>" for claims. A single moment shows a short description instead.
- **Timeline line styles:** a reader's own hunch with a time is drawn dotted red, a third style beside frame 08's "shown by the story" (solid) and "someone's claim" (dashed), so all three categories differ by line, not colour alone.
- **Overlapping accounts** (two places for the same person at the same time) are hatched with the caption "two accounts overlap", never "contradiction" (R7). The crime window is shaded with the reader's own label.
- **Timeline range:** a menu of 4-hour windows plus "2 PM – 6 AM". The rename link edits the title in place.
- **The time marker** can be dragged, clicked on the axis, or moved with the arrow keys. Pressing it opens "What is known at this moment?" (frame 09), and a one-line hint under the chart says so.
- **Dragging an unplaced clue onto the timeline** sets its time (snapped to 15 minutes) and adds the row's person. The clue editor is the keyboard alternative.
- **Moment view (frame 09):**
  - "change status" switches between Verified and Unverified.
  - "Use in a theory →" lists your theories and adds the clue as supporting evidence. With no theories it offers "Start a theory".
  - The panel title is the clue's own text, because clues have no separate title.

## Theories (Brianna)
- **"Leaves unexplained"** is deterministic. It lists clues filed as fact or testimony, up to the reader's chapter, that another theory cites or that involve this theory's suspect, and that this theory doesn't cite. This reproduces what frame 10 shows.
- **Theories:**
  - Each theory column shows the first four clues it accounts for and four it leaves unexplained, with "and N more".
  - "Revise the case" opens an editor whose second tab, "Make your case", assembles the argument, motive, means and opportunity with their cited clues, plus everything still unexplained (R8).
  - Up/down buttons next to each suspect are the keyboard alternative to dragging.
  - "Answer in the margin" saves your answer under that suspect and chapter.
  - "Share with the club" only appears for a case that has a club.
- **"+ Draft a new hypothesis"** asks which suspect it's about. A case with no suspects offers "+ Mark a suspect first", linking to Cast.

## Recap (Brianna)
- **Recap:**
  - It sits outside the case shell, as frame 03 shows no running head.
  - The as-of chapter is a select in the "Chapters I–N" line and defaults to where you are.
  - The prose uses a fixed template over spoiler-safe clues only.
  - "Open questions" are your hunches that contain a question, shown whole.
  - Grouping by Character / Time / Place changes the right-hand page.
  - "Continue to Chapter N" opens The Book there. Page numbers at the foot are decorative.

## Club (Brianna)
- **Club members** (Priya, Ben, Sofía) are invented first names, not real people.
- **Club page (no frame):**
  - It shows you and each member, how far they've read, and their shared lineup (locked, with an explanation, until your chapter reaches theirs).
  - "Meeting mode" lines up the unlocked lineups side by side. It also lists questions and unchecked accounts from your notes, only up to the lowest chapter anyone present has reached, through the same spoiler gate as the recap.
