# The Casebook: spec and acceptance checks

Source of truth for *what* to build. Visual source of truth is Figma → page **Hi-Fi 2**:
https://www.figma.com/design/y22hxb6OS1nPPtvOdAFvU9/A5-Murder-Mystery-Evidence?node-id=90-777

## Figma frame links (fill this in once)
In Figma, right-click each frame → Copy link to selection, then paste the link here. Claude Code uses these with the Figma MCP.
PNG exports of every frame also live in `design/hifi/` as a fallback.

| Screen | Figma link | PNG | What the frame shows |
|---|---|---|---|
| Home / Bookshelf | [96:252](https://www.figma.com/design/y22hxb6OS1nPPtvOdAFvU9/A5-Murder-Mystery-Evidence?node-id=96-252) | `design/hifi/01_Home.png` | Current case with chapter progress, "Resume the case" / "Read the recap first", evidence counts, other open cases, Thursday Mystery Club card, "How Casebook works" steps, "+ Open a new case". |
| New case | [96:373](https://www.figma.com/design/y22hxb6OS1nPPtvOdAFvU9/A5-Murder-Mystery-Evidence?node-id=96-373) | `design/hifi/02_New case.png` | "What are you investigating?": where the mystery lives (book / TV / game / podcast / real life), mystery type, title + chapter/episode count + progress, "File the case". Side panel previews how the wording changes (e.g. Chapter → Episode). |
| Recap ("Previously, in…") | [98:135](https://www.figma.com/design/y22hxb6OS1nPPtvOdAFvU9/A5-Murder-Mystery-Evidence?node-id=98-135) | `design/hifi/03_Recap.png` | Spoiler-safe recap for chapters read: prose summary, current lineup, open questions, chronology of notes by category, Character / Time / Place grouping, "Continue to Chapter X". |
| Evidence Board (default) | [98:236](https://www.figma.com/design/y22hxb6OS1nPPtvOdAFvU9/A5-Murder-Mystery-Evidence?node-id=98-236) | `design/hifi/04_Evidence board.png` | In-tray, Move / Draw thread toggle, Arrange by person / chapter / type, Paper button, first-use "How to draw a thread" hint, line-style legend (confirmed / suspected / testimony). |
| Board: drawing a thread | [161:533](https://www.figma.com/design/y22hxb6OS1nPPtvOdAFvU9/A5-Murder-Mystery-Evidence?node-id=161-533) | `design/hifi/04a_Board.png` | Mid-drag from a card's handle to another card, with the hint "Let go on the letter to connect it to Ellie Park". |
| Board: new-thread pop-up | [161:722](https://www.figma.com/design/y22hxb6OS1nPPtvOdAFvU9/A5-Murder-Mystery-Evidence?node-id=161-722) | `design/hifi/04b_Board.png` | Connection pop-up after dropping: verb with suggestions, certainty (confirmed / suspected / testimony), source, "What the story actually says", "My interpretation", "Pin the thread" / Cancel. |
| Board: edit-thread pop-up | [161:954](https://www.figma.com/design/y22hxb6OS1nPPtvOdAFvU9/A5-Murder-Mystery-Evidence?node-id=161-954) | `design/hifi/04c_Board.png` | Same pop-up opened by clicking an existing thread label, with Save / Cancel / "Remove thread". |
| Board: background picker | [163:738](https://www.figma.com/design/y22hxb6OS1nPPtvOdAFvU9/A5-Murder-Mystery-Evidence?node-id=163-738) | `design/hifi/04d_Board.png` | "Make the board your own" pop-up: paper (Ivory / Parchment / Kraft / Cork / Slate), pattern (plain / ruled / squared / dotted), thread colour, "Use this paper for every case", "Reset to ivory". |
| Quick Capture | [99:215](https://www.figma.com/design/y22hxb6OS1nPPtvOdAFvU9/A5-Murder-Mystery-Evidence?node-id=99-215) | `design/hifi/05_Quick capture.png` | Modal over the board with tabs Voice note / Photo of a page / Written note / Time & place, chapter stamp, recording + transcript, said by, when in the story, file as, "Save to the in-tray". |
| In-tray / Sort | [99:505](https://www.figma.com/design/y22hxb6OS1nPPtvOdAFvU9/A5-Murder-Mystery-Evidence?node-id=99-505) | `design/hifi/06_Sorting the evidence.png` | In-tray strip above Facts / Testimony / Conjecture columns with counts, a clipping being dragged into Testimony, sort by chapter / person / newest. |
| Cast ("Dramatis Personae") | [100:340](https://www.figma.com/design/y22hxb6OS1nPPtvOdAFvU9/A5-Murder-Mystery-Evidence?node-id=100-340) | `design/hifi/07_Cast.png` | Trait-first character cards with role stamps (Suspect No. 1–3, Witness), filters by role, sort by role / first seen / notes, search by name or trait, "Enter a new person". |
| Timeline ("The Night of the Murder") | [100:527](https://www.figma.com/design/y22hxb6OS1nPPtvOdAFvU9/A5-Murder-Mystery-Evidence?node-id=100-527) | `design/hifi/08_Timeline.png` | One row per character over a 7–11 PM axis, solid spans = shown by the story, dashed = someone's claim, shaded estimated time of death, 9:30 scrubber, "Not yet placed" tray with a card being dragged on. |
| Timeline expanded ("What is known at this moment?") | [101:447](https://www.figma.com/design/y22hxb6OS1nPPtvOdAFvU9/A5-Murder-Mystery-Evidence?node-id=101-447) | `design/hifi/09_Timeline_expanded.png` | Picked time (9:30 P.M.) from a time list, who was where at that moment, and a detail panel for one account (status, what it disagrees with, observations, "Use in a theory"). |
| Theories / Lineup ("Hypotheses") | [101:597](https://www.figma.com/design/y22hxb6OS1nPPtvOdAFvU9/A5-Murder-Mystery-Evidence?node-id=101-597) | `design/hifi/10_Theories.png` | Drag-ranked lineup with motive / means / opportunity markers, two theories with "Accounts for" / "Leaves unexplained", confidence slider, devil's advocate prompt, "Replay my lineup", "Share with the club" (locked at Chapter X). |
| The Book (e-book reader) | [164:810](https://www.figma.com/design/y22hxb6OS1nPPtvOdAFvU9/A5-Murder-Mystery-Evidence?node-id=164-810) | `design/hifi/11_The book.png` | "I. The Book" tab: an in-app reader for the current chapter (page X of Y) with highlights colour-coded fact / testimony / hunch, a selection toolbar (Highlight / Add a note / Clip as evidence → file as fact / testimony / conjecture, with said-by and page), margin notes, clips from this chapter, and a "Linked e-book" panel (EPUB "synced from your e-book library", "Change the source"). **Team to decide:** built as an in-app reader using the public-domain Project Gutenberg texts. |
| Style guide ("Editorial system") | [94:1418](https://www.figma.com/design/y22hxb6OS1nPPtvOdAFvU9/A5-Murder-Mystery-Evidence?node-id=94-1418) | (no PNG export) | Type styles (Playfair Display, Newsreader, Courier Prime), colour variables, Button, Stamp, Portrait, Clipping states, Running head, paper grain. Built as `/styleguide` (R2). |

No frame in Figma for: **Club / Share** (only the Home club card and the "Share with the club" button on Theories). A minimal club page was built, then removed on 2026-12-02 together with the Home club card and "Share with the club"; see `docs/DECISIONS.md` › Demo-day simplification.

## Hi-fi critique feedback (must be visibly addressed)
1. People thought it was a game → make the purpose obvious: tracking evidence while reading a mystery (onboarding line, labels, copy).
2. The connection panel on the right of the board becomes a **pop-up**.
3. (Suggestion) Connect to an e-book page and highlight there → see Open decisions.
4. Limit to **3 typefaces**.
5. Stronger visual hierarchy: one clear primary action and focal area per screen.
6. Board background color customization.
7. Make it obvious how to **create a line** (visible connect handle or "Connect" mode, plus a first-use hint).

## Research findings → features (for defending design decisions)
| Finding | Feature |
|---|---|
| Tracking is "too much work" | Quick Capture in a few seconds, auto chapter stamp, sort later |
| Details forgotten between short sessions | Spoiler-safe Recap ("Previously on") |
| People remembered by trait, not name | Trait-first Cast cards |
| Motive/psychology matter | Means / Motive / Opportunity per suspect |
| Known vs. suspected is fuzzy; narrator bias | Fact / Testimony / Conjecture ledger, "said by", narrator flag |
| Theories evolve; tunnel vision | Drag-rank lineup, multiple theories, Make Your Case + unexplained clues, devil's advocate |
| Mysteries are social; book clubs read in chunks | Spoiler-safe Recap to read before a club meeting (chapter-locked club sharing and meeting mode were built, then cut on 2026-12-02) |
| Games "hold on to your evidence" | Board and in-tray hold everything for you |

## Technical requirements (approved list) with acceptance checks
Each check is something a TA should be able to do in the running app.

**R1 Hello world.** React app running on the intended device: an iPad, as a native app (Capacitor), landscape, at 1194×834.
- [ ] The iPad app runs in the iPad Pro 11" simulator or on an iPad (see README "Run it on iPad") at 1194×834 landscape, with nothing scrolling sideways. `npm run dev` serves the same app for development.

**R2 Hello styles.** `/styleguide` route renders every style-guide element.
- [ ] Each typeface (max 3) at every weight used, every color token, every icon, paper textures, evidence cards in each state (fact, testimony, conjecture, selected), each connection style, and a pop-up.
- [ ] Board background color can be changed and card text stays readable (contrast ≥ 4.5:1 on every preset).

**R3 Interactive evidence board and connections.**
- [ ] Drag a clue from the in-tray onto the board.
- [ ] Reposition cards; positions persist after refresh.
- [ ] Create a connection between two cards through an obvious interaction.
- [ ] Assign a relationship label and certainty (confirmed / suspected / testimony), each with a distinct line style.
- [ ] Connections stay attached while cards move.
- [ ] Clicking a connection opens a pop-up to edit or delete it.

**R4 Multimodal Quick Capture.** One click away from every screen (a keyboard shortcut is nice to have).
- [ ] Save a text note.
- [ ] Upload a photo (file picker and drag-drop), with a preview.
- [ ] Record a voice note, play it back, and re-record. Handle the mic-permission-denied case gracefully.
- [ ] Each clip is auto-stamped with the current chapter, with optional person/source and time or location.
- [ ] After saving, it appears in the in-tray immediately.

**R5 Sorting and synchronized data.**
- [ ] Drag a clue from the in-tray into Fact / Testimony / Conjecture.
- [ ] Change its category or "said by" source.
- [ ] The change shows up on the board card, the timeline, Cast, and Theories without a reload.
- [ ] A Cast card lists all clues linked to that character.
- [ ] Edits persist across navigation and a full page refresh.

**R6 Case management, reading progress, spoiler-safe recap.**
- [ ] Create a new case (title, author, chapter count), and open an existing one.
- [ ] Set the current chapter/episode.
- [ ] The Recap only includes clues from chapters up to the selected one (grouped by character, time, or place). Moving the chapter back hides later clues.
- [ ] Switching between two cases keeps each case's progress and evidence separate.

**R7 Timeline / time-based investigation.**
- [ ] Clues with a time range render as spans on a time axis, grouped by character (or location).
- [ ] Facts and claims look visibly different.
- [ ] Selecting a time (e.g. 9:30 p.m.) lists who was where and which clues apply at that moment.
- [ ] Alibi spans that overlap the crime window are shaded but never labeled "contradiction".
- [ ] Editing a clue's time or certainty updates the timeline.

**R8 Suspect ranking and theory building.**
- [ ] Drag suspects to reorder the lineup; the order persists. A history snapshot is saved per chapter.
- [ ] Create two or more theories and edit each one independently.
- [ ] Add evidence from the case to a theory as supporting evidence.
- [ ] Record motive / means / opportunity, each marked confirmed or suspected.
- [ ] Set confidence.
- [ ] "Make your case" assembles the reader's argument with the clues they cited, and lists the case's clues the theory doesn't explain yet. This is deterministic, with no AI involved.
- [ ] The devil's advocate prompt ("What would have to be true for your #2 to be guilty?") uses the reader's own #2 suspect and never hints at the answer.

## Open decisions (the team decides; Claude doesn't)
- **E-book integration**: DECIDED (2026-11-28). Build frame 11 as an in-app reader using the Project Gutenberg texts of *Styles* and *Hound*; other cases can load a plain `.txt` file. No EPUB. Simplified on 2026-12-02 to a plain reader (chapter picker, page turns); highlighting and clipping from the text were removed. Original options were: (a) cut it; (b) "Import highlight": paste a passage plus a location, which becomes a clue with that chapter.
- **Book club sharing**: DECIDED (2026-11-28): option (a), pre-loaded club members plus meeting mode. Original note (tentative requirement): If "Share with the club" or "Locked at Chapter X" stays in the UI, it must work. Options: (a) seeded club members whose shared lineups unlock only when your chapter reaches theirs, plus meeting mode side by side (hardcoded, which the brief allows if it's indistinguishable from a real backend); (b) real sharing between two browsers using Supabase. Option (b) means bringing two laptops to the demo. **Later cut (2026-12-02):** the club page, meeting mode and "Share with the club" were removed to simplify the app for the demo; club data stays in the store.
- **Suspicion replay** (post-reveal animation): stretch goal only.
- **Voice transcription**: DECIDED (2026-11-28): in, using Chrome's Web Speech API live while recording. If it is unavailable or fails, the audio is kept and the transcript stays empty and editable. **Updated (2026-12-01) for the iPad app:** Web Speech isn't available there, so the recording is transcribed by Apple's speech recognizer when you press Stop (on-device when supported).

## Main narrative scenario (what the demo walks through)
1. Charlotte opens The Casebook and sees her bookshelf. She resumes *Styles* at Chapter 6.
2. While reading, she hits Quick Capture and records a voice note about the overheard quarrel. It's stamped Ch. 6 and lands in the in-tray.
3. Later she sorts the in-tray. The quarrel becomes Testimony, said by the maid.
4. On the board she drags it in and connects it to the husband with the label "argued with", marked suspected.
5. On the timeline she checks who was where at 9:30 p.m. and sees an alibi overlap shaded.
6. In Theories she moves the husband below the companion, raises confidence, and runs Make Your Case, which lists two unexplained clues.
7. Before book club she opens Recap at Chapter 6 (nothing from later chapters).
