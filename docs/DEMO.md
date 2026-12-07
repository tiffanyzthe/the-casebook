<!-- AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use". -->

# The Casebook: 3-minute demo for the TAs

## Script

**What it's for (0:00–0:30).** The Casebook is an evidence notebook for people reading a murder mystery. It's a reading companion, not a game. Meet Charlotte: she reads in short bursts paced by her book club, forgets names between sessions, finds note-taking "too much work", and won't look things up online for fear of spoilers. The Casebook lets her catch a clue in seconds and sort it later, and it never shows her anything past the chapter she has reached.

**Why an iPad (0:30–0:40).** We moved from desktop web to an iPad app because every Hi-Fi 2 frame was designed at iPad Pro 11″ landscape (1194×834). The app now uses the frames' exact sizes and is built for touch.

**Getting started (0:40–0:55).** Open The Casebook in landscape. If anyone has used it before you, go to the front page and tap **Settings → Reset demo data**. The front page is a bookshelf: Charlotte is at Chapter VI of *The Mysterious Affair at Styles*. Tap **Resume the case**.

**One session (0:55–2:45)**, following the SPEC scenario:
1. **Capture.** Tap **+ Capture**, choose **Voice note**, and record the overheard quarrel. It's stamped Chapter VI automatically, and **Save to the in-tray** files it for later.
2. **Sort.** Open **IV. Sort** and drag the clipping into **Testimony**. Tap it and set **Said by** to Dorcas, the parlourmaid. It now reads "unverified".
3. **Board.** On **II. Board**, press and hold the clipping in the in-tray and drop it on the board. Drag from a card's ○ to Alfred Inglethorp, then type "argued with", choose **Suspected** and tap **Pin the thread**. A suspected thread is drawn dashed.
4. **Timeline.** On **V. Timeline**, move the marker to 9:30 p.m. and tap it to open **What is known at this moment?** It lists who was where. Two accounts of the same person overlapping are hatched, and we never label that a "contradiction".
5. **Theories.** On **VI. Theories**, drag the husband below the companion: his theory now reads "No. 2 in your lineup", because the theories follow the lineup. Raise your confidence, then open **Revise the case → Make your case**: it sets out your argument with the clues you cited, plus the clues the theory leaves unexplained.
6. **Recap.** Tap **Recap**: "Previously, in…" is what Charlotte reads before her next session or club meeting. Set it to an earlier chapter and the later clues disappear.

**Close (2:45–3:00).** Every view reads the same notes, so a change in one screen shows up everywhere. Try it yourselves: every button works.

## Key design decisions and the research behind them

| Decision | Research finding |
|---|---|
| Quick Capture in seconds, auto-stamped with the chapter; sort later from the in-tray | Tracking felt "too much work" |
| Spoiler-safe Recap ("Previously, in…"), filtered by chapter | Details are forgotten between short reading sessions, and book clubs read in chunks; readers avoid looking things up for fear of spoilers |
| Trait-first Cast cards ("the much-younger husband") | People remember characters by trait, not by name |
| Motive / means / opportunity for each suspect | Motive and psychology matter to readers |
| Fact / Testimony / Conjecture ledger, "said by", narrator flag | The line between known and suspected is fuzzy, and narrators can be biased |
| Ranked lineup, competing theories, Make your case with unexplained clues, devil's advocate | Theories change as you read, and readers risk tunnel vision |
| Board and in-tray keep everything you have found | Detective games "hold on to your evidence" for you |
