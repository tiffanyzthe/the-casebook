<!-- AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use". -->

# Prompts given to Claude Code

The course requires us to credit AI. This logs, verbatim, the prompts we gave Claude Code, newest at the bottom. The general playbook lives in `docs/PROMPTS.md`.

---

## 2026-11-28 · Map the hi-fi PNGs into SPEC

```
Look at every PNG in design/hifi and update the Figma frame table at the top of
docs/SPEC.md so each row matches a real screen and its PNG path. 04a–04d are board
states and 09 is the expanded timeline. "11_The book" may relate to the e-book
integration open decision, so describe what it shows and flag it for the team.
Don't change anything else. Commit when done.
```

Follow-up: "No, keep it on main and push."

## 2026-11-28 · Build the whole app

```
Read CLAUDE.md, docs/SPEC.md, and every image in design/hifi/. Build the entire
Casebook app end to end so the full narrative scenario in SPEC works, in these
phases, committing and pushing to main after each one:
1. Scaffold (stack in CLAUDE.md), README with "AI use" section, docs files.
2. Data store, types, spoiler selector, cascading deletes, vitest tests, and
   realistic demo data for Styles + Hound (reader's notes, no quotes).
3. Style tokens (max 3 typefaces) + shared components + /styleguide page.
4. App shell + Home + New case.
5. Every remaining screen in design/hifi: Recap, Board (04-04d), Quick Capture,
   Sorting, Cast, Timeline (08-09), Theories, The Book (use the Project Gutenberg
   text of Styles), and the club card + share button with pre-loaded club members.
Every visible control must work. Voice transcription via Chrome's Web Speech API,
with audio kept if it fails. Where a frame doesn't specify something, make the
minimal choice and log it in docs/DECISIONS.md. Don't stop to ask unless you're
truly blocked. After each phase run typecheck, lint, and tests, and check the
page in the browser.
```

Answers given during planning:
- "Open the club" opens a small club page with meeting mode.
- The Book bundles both Gutenberg texts, and new cases can load a `.txt` file.
- Live Web Speech transcription is acceptable.

## 2026-11-30 · Phase 2: Sort (Hemosoo)

```
Start Sort
```

Same Phase 2 screen audit (frame 06, SPEC R5, TA-style tests), with the plan approved before any changes. The drag sensor lines that PR #2 changes were left alone.
## 2026-11-29 · Phase 2: Quick Capture (Hemosoo)

```
Start Quick Capture
```

Same Phase 2 screen audit as The Book (frame 05, SPEC R4, TA-style tests), with the plan approved before any changes. The microphone was faked in the browser for testing. Lines that PR #2 rewrites for the iPad were left alone.
## 2026-11-28 · Phase 2: The Book (Hemosoo)

Started with "Start The Book", following the team's Phase 2 screen prompt:

```
I own The Book screen (design/hifi/11_The book.png). Read CLAUDE.md and docs/SPEC.md. Then:
1. Open my screen in the running app and compare it with the PNG and its Figma frame.
   List every difference in layout, spacing, type, color, and wording.
2. Go through each SPEC check I own and list anything that doesn't fully work.
3. Act as a TA who won't follow a script: empty and very long inputs, refresh
   mid-flow, deleting things used on other screens, a brand-new empty case,
   switching cases. List every bug.
Make a plan to fix all of it, then fix it. Log anything the design doesn't
specify in docs/DECISIONS.md. Run typecheck, lint, and tests, check the console is
clean, then commit, push my branch, and open a pull request.
```

The plan was approved as written (Figma wasn't connected, so the comparison used the PNG).


## 2026-12-01 · Voice transcripts in the iPad app (Hemosoo)

In the iPad app a voice note recorded but never got a transcript. After Claude Code explained why (Web Speech isn't available in an app's web view) and looked into a native speech plugin, the prompt was the grading brief (the mentor grades by using the app, so all functionality must work) plus:

```
SO I WANT THE PLUGIN TO WORK
```

`@capacitor-community/speech-recognition` didn't compile with Xcode 15.2 (Capacitor 8 hides some APIs from older Swift compilers), and in the simulator the web view's mic is a test signal, so running both mics at once couldn't be checked. Claude Code instead wrote a small Swift message handler that transcribes the saved recording after Stop, and tested it in the iPad simulator with a spoken clip made by macOS `say`.

## 2026-12-02 · In-tray and tap targets (Hemosoo)

After asking "what else is left to make this application fully functional?", Claude Code ran the end-to-end suite and an accessibility and tap-target scan, and reported two problems: a clipping just captured could be hidden past the edge of Sort's one-row in-tray (from the earlier Sort change), and most controls were under 44px on the iPad. The prompt was:

```
Fix both
```

## 2026-12-02 · Voice transcripts on a real iPad (Hemosoo)

Testing on a real iPad, every voice note said it couldn't be transcribed. The prompt was:

```
Also the voice note says This note couldn't be transcribed. Your recording is kept. Type the gist below if you like. I don't think the transcription is working..
```

Claude Code made on-device recognition fall back to Apple's servers, asked the recorder for MP4 audio, and logged the exact error to Xcode's console. Checked on the iOS 27.2 simulator (it records MP4 by default) and then on the iPad, where it transcribed.

## 2026-12-02 · Fit the iPad and simplify for the demo (Hemosoo)

Testing on a real iPad: "Why do we have to scroll down that's super chopped. Can you edit so all things fit on the screen at all times", then a list of board and Book problems ("I don't think we need 3 different boards", "the book in line highlighting then clip as evidence doesn't work", "need a way to edit cards on the board itself"), then "there are too many 'possible' features in my opinion. Is it possible to simplify to like 80% of features". Hemosoo picked what to remove from a list of extras that aren't spec checks (book club, lineup replay, sort/filter controls, paper extras) and chose a plain reader for The Book. See DECISIONS › Demo-day simplification.
