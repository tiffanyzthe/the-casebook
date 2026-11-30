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

## 2026-11-29 · Phase 2: Cast (Hemosoo)

```
Can you git pull and consider changes then continue working
```

Nothing new was on `main`. Brianna's open PR #2 showed the hi-fi PNGs are 2× exports of 1194×834 frames, so The Book's sizes (PR #1) were redone in Figma px. Then Cast went through the same Phase 2 audit (frame 07, R5's Cast checks, TA-style tests).

