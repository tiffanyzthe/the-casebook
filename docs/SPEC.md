# The Casebook: spec and acceptance checks

Source of truth for *what* to build. Visual source of truth is Figma → page **Hi-Fi 2**:
https://www.figma.com/design/y22hxb6OS1nPPtvOdAFvU9/A5-Murder-Mystery-Evidence?node-id=90-777

## Figma frame links (fill this in once)
In Figma, right-click each frame → Copy link to selection, then paste the link here. Claude Code uses these with the Figma MCP.
PNG exports of every frame also live in `design/hifi/` as a fallback.

| Screen | Figma link | PNG |
|---|---|---|
| Home / Bookshelf | | design/hifi/home.png |
| Quick Capture | | |
| In-tray / Sort | | |
| Evidence Board | | |
| Connection pop-up | | |
| Timeline (The Night Of) | | |
| Cast | | |
| Theories / Lineup | | |
| Recap | | |
| Club / Share | | |
| Style guide | | |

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
| Mysteries are social; book clubs read in chunks | Chapter-locked club sharing, meeting mode |
| Games "hold on to your evidence" | Board and in-tray hold everything for you |

## Technical requirements (approved list) with acceptance checks
Each check is something a TA should be able to do in the running app.

**R1 Hello world.** React web app running in a desktop browser at the intended size.
- [ ] `npm run dev` serves the app; the deployed URL loads in Chrome at 1440×900.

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
- **E-book integration** (tentative requirement). Options: (a) cut it; (b) "Import highlight": paste a passage plus a location, which becomes a clue with that chapter. Option (b) is cheap and meets the critique halfway.
- **Book club sharing** (tentative requirement). If "Share with the club" or "Locked at Chapter X" stays in the UI, it must work. Options: (a) seeded club members whose shared lineups unlock only when your chapter reaches theirs, plus meeting mode side by side (hardcoded, which the brief allows if it's indistinguishable from a real backend); (b) real sharing between two browsers using Supabase. Option (b) means bringing two laptops to the demo.
- **Suspicion replay** (post-reveal animation): stretch goal only.
- **Voice transcription**: out unless decided otherwise. If it stays in, it has to work reliably (that's a requirement).

## Main narrative scenario (what the demo walks through)
1. Charlotte opens The Casebook and sees her bookshelf. She resumes *Styles* at Chapter 6.
2. While reading, she hits Quick Capture and records a voice note about the overheard quarrel. It's stamped Ch. 6 and lands in the in-tray.
3. Later she sorts the in-tray. The quarrel becomes Testimony, said by the maid.
4. On the board she drags it in and connects it to the husband with the label "argued with", marked suspected.
5. On the timeline she checks who was where at 9:30 p.m. and sees an alibi overlap shaded.
6. In Theories she moves the husband below the companion, raises confidence, and runs Make Your Case, which lists two unexplained clues.
7. Before book club she opens Recap at Chapter 6 (nothing from later chapters), then shares her lineup.
