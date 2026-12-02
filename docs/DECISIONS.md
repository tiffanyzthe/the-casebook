<!-- AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use". -->

# Design decisions and deviations

Every place where the build makes a choice the Figma frames or `docs/SPEC.md` don't spell out. Each line says what was chosen and why, so the team can review and defend it (or change it). Newest at the bottom of each section.

## Shared (whole team)

### Team decisions (made 2026-11-28)
- **E-book integration: in.** Frame 11 is built as an in-app reader. *Styles* and *Hound* use their public-domain Project Gutenberg texts, bundled with the app. Any other case can load a plain `.txt` file through "Change the source" (kept in IndexedDB, split by chapter headings). EPUB isn't supported, because it would need a zip library the team hasn't agreed on.
- **Book club: option (a).** Pre-loaded club members, each with how far they've read and their own lineup. Your lineup is shared "locked at" your current chapter. A member's lineup stays hidden until your chapter reaches theirs. There's a small club page plus a side-by-side meeting mode. No real backend.
- **Voice transcription: in.** Chrome's Web Speech API transcribes live while you record. It sends audio to Google's servers and needs a connection, so it's an add-on: if it's missing, offline, or fails, the audio is still saved and the transcript stays empty and editable, with a one-line note saying why. Recording itself (MediaRecorder) is fully local.
- **Branching:** for the initial build, phases were committed straight to `main` at Tiffany's request instead of `feat/*` branches.

### iPad (decided 2026-11-29, Brianna)
- **The Casebook is an iPad app, not a desktop web app.** The React code ships inside Capacitor's native iOS shell (`ios/`, iPad only, landscape, iOS 16+). The web build still works, so `npm run dev` stays the everyday way to work on it. Every Hi-Fi 2 frame is 1194×834 (iPad Pro 11" in landscape), so screens use the frames' exact px values; Brianna's screens (Timeline, Theories, Recap, Club) were brought to them in this change, and the shared shell and teammates' screens keep their current sizes until their owners review.
- **Touch first.** Drags start with a short press and hold (180ms), so a swipe still scrolls a list; a mouse or trackpad drags at once (`src/lib/sensors.ts`). Small controls get an invisible 44px tap area (`.tap-target`, menus, the modal close, the board's ○ handle). Hover-only hints were replaced: the board's ○ handle is always filled on touch screens, and wording says "tap" rather than "click".
- **No HTML5 drag and drop.** iPad web views don't support it reliably, so the board's in-tray now carries cards with dnd-kit, like Sort, Timeline and Theories.
- **The Book on touch:** a long-press selection (and dragging its handles) opens the clipping toolbar, which sits a little lower so the selection handle doesn't cover it.
- **Finger-sized tap areas everywhere (2026-12-02, Hemosoo).** Most controls were 14–38px tall on the iPad. On touch screens only, the shared Button, Choice and Menu trigger, the case tabs, the Recap link, board thread labels and mode buttons, Cast's "Open →", the front page links and the new-case type buttons now carry `.tap-target` (an invisible 44 × 44px hit area; nothing looks different). Small native selects (top-bar chapter, The Book's chapter, Timeline hours) use `.tap-select`, extra padding taken back with a negative margin. Recap's "up to chapter" select sits inside a sentence, where that trick shifts the line, so it keeps its 32px. Cast's "+ Enter a new person" row already draws its dotted rule with `::after`, so it gets a 44px minimum height instead. Not changed (owners to decide): Timeline span bars are 34px tall and point events 11px wide, and Theories drag handles are 32px wide.
- **Voice notes:** live transcription (Web Speech) isn't available inside the iOS app. The blocked-microphone message points to the iPad's Settings instead of Chrome's address bar.
- **Voice transcripts on the iPad (2026-12-01, Hemosoo):** so a voice note gets a real transcript in the iPad app, the recording is handed to Apple's speech recognizer when you press Stop (`ios/App/App/Transcriber.swift`). The transcript box says "Transcribing…" and can't be edited for the second or two that takes (a state the frames don't draw), then fills in and stays editable. It isn't live, word by word, like Chrome: running Apple's recognizer on the mic at the same time as the web view's recorder risks iOS cutting off the recording, and the simulator can't show whether it does. Transcribing the saved file uses the mic only once. On-device recognition is tried first when the iPad supports it (works offline, audio stays on the iPad); if that fails, for example because the iPad's speech model isn't downloaded, it retries once with Apple's servers (2026-12-02: on a real iPad, on-device-only failed every time). Inside the app the recorder asks for MP4 audio, which the recognizer can read. A failure prints its exact reason to Xcode's console. iOS asks for Speech Recognition permission the first time. If it's refused, unavailable, or hears nothing, the audio is kept and a one-line note says why, as before. It's a plain WebKit message handler, not a Capacitor plugin or an npm package: Capacitor 8 hides some plugin APIs from Xcode 15.2's compiler, and the community speech plugin doesn't build there. No new library.
- **Photos and recordings** are stored in IndexedDB as bytes plus their type rather than as Blob objects, because some WebKit storage refuses Blobs. Older saved Blobs still load.
- **Mono letter-spacing** (`--tracking-mono`) is now Figma's Ed/Mono 2% (about 0.23px) instead of 0.12em, which made "TESTIMONY · CH. I" wrap on narrow cards. This touches every mono label, so the owners of Board, Sort and Cast should glance at theirs.
- **Tests:** Playwright runs an `ipad` project (WebKit, iPad Pro 11 landscape, touch) and a `chromium` project at the same size. WebKit won't let a test fake a touch, so the touch-drag tests run in Chromium. Two WebKit messages that only happen when a test reloads the page mid-load are ignored (see `e2e/helpers.ts`).
- **SPEC R1** now names the iPad. The team should confirm that wording, since R1 is part of the approved list.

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
- **iPad sizes (2026-12-02):** the front page uses frame 01's px values (58px masthead, 64px lead title, 548 / 262px columns), so the whole page fits on one 1194×834 screen as in the frame. A long title like *The Mysterious Affair at Styles* takes two lines, which the frame doesn't show; the page still fits. The standfirst is Newsreader Medium Italic as in the frame, which adds that one weight of an existing typeface. Settings stays in the dateline (frame 01 doesn't show it). The shelf tabs get invisible 44px tap areas on touch screens.

## New case (Tiffany)
- **New case asks for an author** (R6 requires title, author and chapter count). Frame 02 has no author field, so a plain "Author" field sits under the particulars. For non-book media it reads "By (writer, studio or host)" and is optional.
- **Media and chapter words:** television and podcasts count in episodes. Books, games and real-life cases count in chapters. The "as far as" verb follows the medium (read, watched, played, listened, followed).
- **Mystery type vocabulary** (frame 02's side panel): the preview lists only the words that change. Frame 02's example names the missing person ("Nora"), but the form doesn't ask for a victim's name, so Casebook says "they". A non-murder type also renames the timeline (e.g. "The day they vanished").
- **After filing a case** the reader lands on its Board, which is also where a case opens by default. The frame doesn't specify a destination.
- **iPad sizes (2026-12-02):** frame 02's px values. The double rule runs the full width under "Return to the front page", with the side panel below it. The chosen medium shows ☒ and is set in Playfair bold. The chosen mystery type is ringed and tilted 1.5°, as drawn. Each "/" now follows its option, so a wrapped line never starts with one.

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
- **iPad sizes (2026-12-02):** the header, tools, in-tray, legend, thread labels, person slips and "How to draw a thread" card use frame 04's px values. Mono labels were checked with the new 2% tracking and read as in the frame. The thread pop-up (04b/04c) is 340px wide, 12px more than the frame, so Confirmed / Suspected / Testimony fit on one line with real text metrics; the chosen one is not bolded, as in 04c. In the demo data the coffee clipping sits a little further right, so the "poured" label no longer covers its text.

## Style guide (Tiffany)
- **Three typefaces, taken from the Figma "Editorial system" frame (94:1418):** Playfair Display (headlines), Newsreader (body, italics, small caps), Courier Prime (stamps and labels).
- **Clipping states:** the conjecture card's dotted border and aged tint, the unfiled card's dashed border, and the selected state's pin are copied from the Editorial system frame. Each state also has its own label text, so colour is never the only difference.
- **Pop-ups:** the frames show the thread and paper pop-ups as panels attached to the board. These are plain positioned panels that close on Escape or a click outside. Larger forms (Quick Capture, editors) use the native `<dialog>` so focus is trapped and returned.
- **Icons:** the frames use almost no icons (close ×, arrows, a search glyph, a drag grip). These come from `lucide-react`, sized and stroked to sit with the type.
- **Newsreader Medium Italic 500** is listed with the other weights, since the front page's standfirst now uses it.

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
- **iPad sizes (2026-12-02):** the running head uses the Ed/Running head component's px values (24px "Casebook", 20px case title, 12.5px section tabs with 30px gaps, a 2.5px + 1px double rule). The Recap link gets an invisible 44px tap area on touch screens.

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
- **Switching tabs while recording** stops the recording. The audio is kept and plays back on the Voice tab, so the mic never keeps listening out of sight. Closing Quick Capture while the browser is still asking for the mic releases it as soon as permission arrives.
- **Photo drop area:** on the Photo tab the whole card accepts a dropped photo (the dashed box lights up), so a photo that misses the box doesn't make the browser open it in place of the app.
- **Dialog:** 600px wide with 12px tabs, as in frame 05. The frame tilts it slightly (about 0.4°). It's kept straight so text stays crisp on non-Retina screens. The transcript is italic, as in the frame.
- **Voice notes:** Record, Stop, playback, Re-record. The waveform comes from the live microphone level. A blocked microphone shows an explanation and a "Write it instead" link.
- **Photos:** file picker or drag and drop, with a preview. Non-images are refused with a message. Photos over 3 MB are scaled to 2000px JPEG before saving so the app stays fast.
- **Clue editor** (no frame): a modal in the Quick Capture style, opened from any clipping, for every field on a clue plus observations and delete (with a confirmation that names what else it removes).

## Sorting (Hemosoo)
- **Sorting from the keyboard:** a clipping takes focus. Enter opens it (file it from the "Filed as" choice in the editor) and Space picks it up to drag with the arrow keys. No extra buttons were added to the cards.
- **The in-tray is one row**, as in frame 06. More clippings than fit scroll sideways inside it, so the three columns stay on screen. A dragged card leaves a dashed outline where it was (the frame's empty dashed box); there's no permanent empty slot.
- **The newest clipping is scrolled into view (2026-12-02, Hemosoo).** Because the in-tray scrolls sideways, a clipping you had just captured could land past the right edge and look missing. Sort now scrolls the newest unfiled clipping into view when you arrive and when one lands, and the "The in-tray · N unfiled" label stays pinned on the left while the cards scroll under it, so it's never cut off. The frame shows a tray that fits, so neither behaviour is drawn.
- **Columns** are equal width with the rule centred in the gap between them, as in frame 06.
- **Sort order** (Chapter / Person / Newest) applies to the in-tray and to every column. Columns have no hand-ordering, because the frame shows none.

## Cast (Hemosoo)
- **Character editor** (no frame): the same style. The trait is the headline field, then name, role, first chapter, notes, and relationships in the reader's own words.
- **Cast stamps:** "Suspect no. N" follows the lineup rank. Witnesses get a forest "Witness" stamp and victims an ink "Victim" stamp. Others get none. The top suspect's card carries the red left rule (frame 07). "Key figures" means victims plus anyone marked "key figure".
- **Portrait colours** follow frame 07: only the top suspect's initials are burgundy; other suspects are muted (the existing `faint` tone), witnesses forest, everyone else ink.
- **Stamped cards** start their text below the stamp, as in frame 07, so a long trait never runs under it. Very long names, traits and notes wrap inside their card instead of widening the page.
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
- **"Does not agree with"** (frame 09) lists accounts that put the same person in a different place at an overlapping time. It's never labelled a contradiction (R7). Each reads "<the note> — per <speaker>, Ch. X", as in frame 09, and tapping one opens it in the panel even if it isn't at the chosen minute.
- **Timeline rows** are people. A clue naming several people appears on each of their rows, and clues naming nobody sit on a "Not tied to anyone" row. A span's label is its place plus "— per <speaker>" for claims. A single moment shows a short description instead.
- **Timeline line styles:** a reader's own hunch with a time is drawn dotted red, a third style beside frame 08's "shown by the story" (solid) and "someone's claim" (dashed), so all three categories differ by line, not colour alone.
- **Overlapping accounts** (two places for the same person at the same time) are hatched with the caption "two accounts overlap", never "contradiction" (R7). The crime window is shaded with the reader's own label.
- **Timeline range:** a menu of 4-hour windows plus "2 PM – 6 AM". The rename link edits the title in place.
- **The time marker** can be dragged, clicked on the axis, or moved with the arrow keys. Pressing it opens "What is known at this moment?" (frame 09), and a one-line hint under the chart says so.
- **Dragging an unplaced clue onto the timeline** sets its time (snapped to 15 minutes) and adds the row's person. The clue editor is the keyboard alternative.
- **Moment view (frame 09):**
  - "change status" switches between Verified and Unverified.
  - "Use in a theory →" lists your theories and adds the clue as supporting evidence. With no theories it offers "Start a theory".
  - The panel title is the clue's own text, because clues have no separate title. A note over 70 characters steps down to 19px so the panel stays readable.
  - The account being looked at is kept in the address (`?clue=`), so it survives the app being reloaded.
- **"Mark the time of death"** (no frame shows a control for it): a small italic link beside "rename" opens a pop-up with From / Until (15-minute steps) and a name, plus Save and "Remove it". Without it a new case could never show the shaded window R7 asks for. An unnamed window is called "estimated time of death". The two links sit side by side so their finger-sized tap areas don't overlap.
- **Overlapping spans in one row** are stacked into as many lanes as they need (each label counts as taking room), and the row grows 38px per extra lane. Frame 08 only shows rows with one or two spans.
- **Unplaced clippings** clip their note to four lines, with "Hour unknown" as the card's own caption line (frame 08); a tap opens the whole note.
- **Legend:** the third item ("your hunch") doesn't fit on frame 08's single header line at 1194px, so the legend and hours menu wrap to a second line under the title, right-aligned.

## Theories (Brianna)
- **"Leaves unexplained"** is deterministic. It lists clues filed as fact or testimony, up to the reader's chapter, that another theory cites or that involve this theory's suspect, and that this theory doesn't cite. This reproduces what frame 10 shows.
- **Theories:**
  - Each theory column shows the first four clues it accounts for and four it leaves unexplained, with "and N more".
  - "Revise the case" opens an editor whose second tab, "Make your case", assembles the argument, motive, means and opportunity with their cited clues, plus everything still unexplained (R8).
  - Up/down buttons next to each suspect are the keyboard alternative to dragging. The drag grip is frame 10's ≡ glyph; a finger presses and holds it to lift the suspect.
  - "Shared with the club ✓" only shows while the shared lineup still matches your current order at this chapter; re-ranking afterwards brings back "Share with the club".
  - The clue picker in "Revise the case" shows every clue the theory cites as a removable chip, even a hunch added from the timeline or a clue from a chapter you've since moved back from.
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
  - The chosen chapter and grouping are kept in the address (`?upto=3&by=place`), so they survive a reload; anything unexpected there falls back to "where you are" and Time. Switching cases starts fresh.

## Club (Brianna)
- **Club members** (Priya, Ben, Sofía) are invented first names, not real people.
- **Club page (no frame):**
  - It shows you and each member, how far they've read, and their shared lineup (locked, with an explanation, until your chapter reaches theirs).
  - "Meeting mode" lines up the unlocked lineups side by side. It also lists questions and unchecked accounts from your notes, only up to the lowest chapter anyone present has reached, through the same spoiler gate as the recap.
  - In meeting mode your own column shows your lineup as it stood at that safe chapter, leaving out anyone introduced later (`meetingLineup` in `selectors.ts`, unit-tested), so a slower reader can't learn of a later suspect from it. A line under it says which chapter it's from.
  - Meeting mode is kept in the address (`?meeting=1`), so it survives a reload.
- **Every screen of Brianna's starts fresh when you switch cases** (the timeline marker, an open editor, the recap's chapter, meeting mode); before, they carried over from the previous case.

### Demo-day simplification (2026-12-02, Hemosoo)
Testing on a real iPad Pro 11" (3rd gen), screens scrolled and the app felt crowded with "possible" features. Decided with Hemosoo:
- **Every screen fits the iPad; the page never scrolls.** The running head and tabs stay put and each screen fills the rest; long lists scroll inside their own panel (Sort's columns, Cast's cards, Timeline's unplaced list and chart with its hour axis pinned, Theories' lineup and theories, Recap's two pages, The Book's side column, the board's in-tray). Board and The Book stretch to fit instead of using fixed `100dvh - Npx` heights, which ignored the iPad's safe-area padding.
- **The status bar is hidden** in the iOS app (`CasebookViewController.prefersStatusBarHidden`): the frames are drawn at the full 1194×834, and it gives every screen 24px back.
- **Board:** the paper now shows in Dark Mode too (React Flow's `light-dark()` layer painted near-black over it); tapping a card in Move mode opens its editor (which has "Take it off the board" and delete); the whole in-tray, not just the dashed box, takes a card off the board; Arrange (Person / Chapter / Type) was removed so there is one board; the paper picker keeps paper colours only (patterns and thread colours removed; saved choices still apply).
- **Removed extras** (none are R1–R8 checks): the book club and meeting mode (Club page, front-page club box, "Share with the club"; club data stays in the store), "Replay my lineup", the front page's shelf filters and archive search, Sort's Chapter / Person / Newest order (chapter order stays), Cast's role filters and order (grouped by role; search stays), and the Lineup's ▲▼ buttons (drag, or Space + arrows on the ≡ handle).
- **The Book is a plain reader:** chapter picker, page and page turns. Selecting text no longer opens the clip toolbar (it competed with the iPad's own menu), highlights and margin notes are not drawn, and the margin column is gone. "Change the source" stays, because a new case needs it to load a text.
- **Board, one mode (later the same day):** the Move / Draw thread toggle is gone. Drag a card to move it, drag from a ○ to draw a thread. Each card has a ○ on all four sides, and a thread is drawn from the side of each card that faces the other card, so its pins point at each other. While a card is held, a strip by the in-tray reads "Drop here to put it back in the in-tray".
- **Hypotheses follow the lineup:** the theory columns are ordered by your lineup and each says "No. N in your lineup", so re-ranking a suspect visibly moves their theory.
- **More than two theories:** a small row above the theory columns reads "Theories 1–2 of 3 · swipe for more" with ‹ › buttons, so the sideways scroll is visible. It only appears when there are more theories than fit (frame 10 draws two).
