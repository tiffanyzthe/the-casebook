<!-- AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use". -->

# The Casebook

An evidence notebook for readers of murder mysteries. Capture a clue in seconds while you read (it's stamped with the chapter automatically), sort it later into fact, testimony or conjecture, connect it on a board, place it on a timeline of the night of the murder, rank your suspects, and read a spoiler-safe recap before your next session or book-club meeting.

Final project for HCI at UPenn (team of 3). It is a reading companion, not a game.

- Product spec and acceptance checks: [`docs/SPEC.md`](docs/SPEC.md)
- Design decisions and deviations: [`docs/DECISIONS.md`](docs/DECISIONS.md)
- Project guide for Claude Code: [`CLAUDE.md`](CLAUDE.md)
- Hi-fi frames: Figma page "Hifi 2", PNG exports in `design/hifi/`

## Setup

The Casebook is an **iPad app**: the React code below, wrapped as a native iPad app with [Capacitor](https://capacitorjs.com). It is laid out for an iPad in landscape (1194×834, iPad Pro 11"), the size the Figma frames are drawn at.

Requires Node 22.22 or newer (`node -v` to check).

```sh
npm install
npx playwright install webkit chromium   # once, for the e2e tests
npm run dev                              # http://localhost:5173
```

For quick work without the iPad, `npm run dev` serves the same app to a browser. Make the window 1194×834 (or use Safari's Responsive Design Mode with "iPad Pro 11-inch", landscape) so it matches the device.

All data stays on the device: case data in `localStorage`, photos and voice notes in IndexedDB. To restore the demo cases, open **Settings → Reset demo data** on the front page.

## Run it on iPad

Building the iPad app needs a Mac with **Xcode** (free). The first time takes a while (Xcode is a large download), after that it's two commands.

### 1. Install Xcode (once)

1. Open the **App Store** on your Mac, search for **Xcode**, and click **Get**. It's about 15 GB, so give it time. Current Xcode needs a recent macOS; if the App Store says your Mac is too old, update macOS first (Apple menu → System Settings → General → Software Update).
2. Open Xcode once. Accept the licence, and when it asks which platforms to install, tick **iOS** (this downloads the iPad simulator, a few more GB).
   - Missed that step? Xcode → Settings → Components, then click **Get** next to iOS.
3. Point the command-line tools at Xcode (it asks for your Mac password):

   ```sh
   sudo xcode-select -s /Applications/Xcode.app/Contents/Developer
   xcodebuild -version   # should print "Xcode 16…" or newer
   ```

### 2. Build the app and open it in Xcode

From the project folder:

```sh
npm install
npm run build        # builds the web app into dist/
npx cap sync ios     # copies it into the iOS project in ios/
npx cap open ios     # opens the iOS project in Xcode
```

### 3. Run it in the iPad simulator

1. In Xcode's toolbar, click the device menu (next to the ▶ button) and choose an **iPad Pro 11-inch** simulator.
2. Press **▶ Run** (or ⌘R). The simulator opens and The Casebook launches in landscape.
3. To rotate or take a screenshot, use the simulator's Device menu. The simulator uses your Mac's microphone for voice notes and asks permission the first time.

### 4. Run it on a real iPad (optional)

1. Plug the iPad into your Mac with a cable and tap **Trust** on the iPad.
2. On the iPad: Settings → Privacy & Security → **Developer Mode** → on (it restarts).
3. In Xcode, click the **App** project in the left sidebar → the **App** target → **Signing & Capabilities**. Tick *Automatically manage signing* and pick your Apple ID under **Team** (Xcode → Settings → Accounts to add one; a free account works, and installs last 7 days).
4. If Xcode says the bundle identifier is taken, change `edu.upenn.casebook` there to something unique, such as `edu.upenn.casebook.yourname`.
5. Choose your iPad in the device menu and press **▶ Run**. The first time, the iPad may ask you to trust the developer: Settings → General → VPN & Device Management → your Apple ID → Trust.

### After you change the code

```sh
npm run build && npx cap sync ios
```

Then press **▶ Run** in Xcode again.

### Troubleshooting

- **`xcode-select: error: tool 'xcodebuild' requires Xcode`**: Xcode isn't installed or isn't selected. Do step 1 again, including the `sudo xcode-select` line.
- **The app opens to a blank page**: `dist/` wasn't copied in. Run `npm run build && npx cap sync ios` and run again.
- **"No such module 'Capacitor'" or a package error in Xcode**: File → Packages → Reset Package Caches, then run again.
- **Voice notes say the microphone is blocked**: on the iPad, Settings → The Casebook → Microphone → on. In the iOS app the transcript appears a moment after you press Stop (Apple's speech recognizer); if it says transcription is turned off, allow Speech Recognition in the same Settings page. The recording is always kept and you can type the gist.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Local dev server |
| `npm run build` / `npm run preview` | Production build and a local preview of it |
| `npm run typecheck` | TypeScript (strict) |
| `npm run lint` | ESLint |
| `npm test` | Vitest unit tests (store logic, spoiler filter, cascades) |
| `npm run e2e` | Playwright: every screen at iPad size in WebKit (with touch) and Chromium, plus the main demo scenario |
| `npx cap sync ios` / `npx cap open ios` | Copy the build into the iPad app / open it in Xcode (see "Run it on iPad") |
| `npm run format` | Prettier |

## AI use

This app's code was written with **Claude Code** (Anthropic's Claude), directed and reviewed by the team.

- Every file Claude Code created or substantially rewrote starts with a header comment: `AI-assisted: generated with Claude Code (Claude), reviewed by <teammate>. See README "AI use".` JSON files can't hold comments, so config files such as `package.json` and `tsconfig*.json` are covered by this note instead.
- Commits made with Claude Code carry a `Co-Authored-By: Claude` trailer.
- The prompts we gave Claude Code, each labelled with what it was used for, are listed in our synopsis document.
- The design (Figma Hi-Fi 2 frames, features and flows) is the team's own work. Where a frame didn't specify something (an empty state, a pop-up nobody drew), Claude Code made the most minimal choice in the existing style and logged it in [`docs/DECISIONS.md`](docs/DECISIONS.md) for the team to review.
- No AI runs inside the app. "Make your case", the devil's advocate prompt and the recap are deterministic.

## Credits

- Book texts: *The Mysterious Affair at Styles* by Agatha Christie (1920) and *The Hound of the Baskervilles* by Arthur Conan Doyle (1902), both public domain in the United States, from Project Gutenberg (eBooks #863 and #2852). The Project Gutenberg header and licence text were removed, as the licence allows when the trademark isn't used.
- Demo clues are short reader's notes written in our own words. They don't quote the books.
- Typefaces (SIL Open Font License, self-hosted through Fontsource): Playfair Display, Newsreader, Courier Prime.
- Icons: [Lucide](https://lucide.dev) (ISC licence).
- Evidence board built with [React Flow](https://reactflow.dev) (MIT); drag and drop with [dnd kit](https://dndkit.com) (MIT).
- Native iPad shell: [Capacitor](https://capacitorjs.com) (MIT).
