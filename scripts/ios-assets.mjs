// The app icon and the launch splash are cut from `assets/logo.svg` and
// `assets/logo-dark.svg` — the reader's mark, a page cut once, in the same
// paper and ink. Ulysses keeps its own U on the page. Run `npm run ios:assets`
// after either drawing changes, then `npm run cap:sync` so the phone gets the
// new build.
//
// The colours go to @capacitor/assets as arguments, and a `#` that begins a
// word is a comment to a POSIX shell but not to cmd.exe, so no single command
// line in package.json means the same thing on Windows and on macOS. This
// script runs the generator without a shell, so it does.

import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const generator = join(root, "node_modules", "@capacitor", "assets", "bin", "capacitor-assets");

/** Keep these in step with `PALETTE` in src/reader/mark.ts and reader.css. */
const paper = { light: "#f3efe4", dark: "#14120f" };

const args = [
  generator,
  "generate",
  "--ios",
  "--iconBackgroundColor", paper.light,
  "--iconBackgroundColorDark", paper.dark,
  "--splashBackgroundColor", paper.light,
  "--splashBackgroundColorDark", paper.dark,
  // The mark is drawn in a 64-unit square, so a logo this wide puts it at
  // about a sixth of the 2732px splash: a mark on the page, not a poster.
  "--logoSplashTargetWidth", "640",
];

const done = spawnSync(process.execPath, args, { cwd: root, stdio: "inherit" });
process.exit(done.status ?? 1);
