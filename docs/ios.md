# The iPhone app

**Status.** The Xcode project is in `ios/`, generated from the reader by
Capacitor 8. It has not been compiled yet: the first build is on a Mac, in Xcode.

## What it is

The iPhone app is this reader in a shell. Capacitor copies the built page
(`dist/`) into a WKWebView inside an Xcode project, so the app is the shelf, the
contents, the sitting, and its note — the same files, the same cut, the same
notes. There is no second reader and no second text to keep in step.

The name is **Joyce**: the reader's name, not one book's, and the label under the
icon, the page title, and `appName` all say it. *Ulysses* is the first work on
the shelf. A store listing needs a name no other app holds, so if **Joyce** is
taken there, the listing can be *Joyce Reader* while the icon still reads Joyce.

Four things are the phone's own, and only the first is in the page's stylesheet:

| On the phone | Where it is written |
| --- | --- |
| The page runs under the clock, the notch, and the home indicator | safe-area padding in `src/reader/reader.css`, `viewport-fit=cover` in `index.html` |
| The clock's ink follows the light or dark page | `src/reader/native.ts` with the status-bar plugin |
| The splash is the mark on paper, light or dark | `assets/logo.svg`, `assets/logo-dark.svg`, cut by `npm run ios:assets` |
| A flick of one finger turns the page | `src/reader/swipe.ts` |

The last place and the theme are kept in the webview's own storage, exactly as
in a browser, so the app opens where the reader stopped.

| Path | Role |
| --- | --- |
| `capacitor.config.ts` | app id, name, `webDir`, status bar, splash |
| `assets/logo.svg` | the icon and splash source: the reader's mark, a page cut once |
| `assets/logo-dark.svg` | the same drawing for the dark appearance |
| `ios/App/App.xcodeproj` | the Xcode project; this is what opens on the Mac |
| `ios/App/App/Info.plist` | display name, orientations, no non-exempt encryption |
| `ios/App/CapApp-SPM/Package.swift` | the Swift package that pulls Capacitor and the plugins; written by `cap sync` |
| `ios/App/App/Assets.xcassets` | the icon and the splash, generated |
| `scripts/ios-assets.mjs` | cuts the icon and splash from the two drawings |
| `src/reader/native.ts` | the shell: status bar ink, splash |
| `src/reader/swipe.ts` | the flick that turns the page |

## On Windows: the delivery step

```bash
npm ci
npm run ios:assets   # only when the mark or the palettes change
npm run cap:sync     # build dist/ and copy it into the Xcode project
npm test             # ios.test.ts fails when the two halves drift
```

`npm run cap:sync` is the whole delivery on this machine: it runs the build and
copies `dist/` into `ios/App/App/public`, which is the folder the app loads.
Nothing in that step needs Xcode.

What cannot be done here: compile, sign, run, or archive. Those need macOS.

## On the Mac: the first build

1. Install **Xcode** from the App Store and open it once, so it installs its
   components. The project's deployment target is iOS 15 and its Swift package
   asks for Swift 5.9, so Xcode 16 or later builds it; Capacitor 8 is built with
   a current Xcode, so keep Xcode up to date.
2. Install **Node 22** and clone the repository, then `npm ci`.
3. `npm run cap:sync`, then `npm run ios:open`. Xcode opens
   `ios/App/App.xcodeproj`. The first open resolves `capacitor-swift-pm` from the
   network through Swift Package Manager and links the plugins from
   `node_modules`: there is no Podfile and no `pod install`.
4. Select the **App** target → *Signing & Capabilities* → set your **Team**. The
   bundle identifier is `com.invocarem.joyce`; if it is taken, change it here and
   in `capacitor.config.ts` together, then `npm run cap:sync`.
5. Choose a simulator or a connected iPhone and press **Run** (⌘R).
6. For TestFlight: destination *Any iOS Device (arm64)*, **Product → Archive**,
   then *Distribute App → App Store Connect*.

The scheme is **App**, and it is committed as a shared scheme in
`ios/App/App.xcodeproj/xcshareddata/xcschemes/`, so `xcodebuild` and
`npm run ios:run` find it before Xcode has ever opened the project. The project
is universal, so it also runs on an iPad, where the page takes its two-column
shape with the note beside the passage; an iPhone-only release sets
`TARGETED_DEVICE_FAMILY = 1` on the App target before archiving.

## What the phone shows

- **The splash** is the reader's mark on paper, in the appearance the phone is
  in, until the first sitting is painted — and for 1.5 seconds at most, so a page
  that never arrives cannot hold it.
- **The status bar** takes light ink on the dark page and dark ink on the light
  one. The theme switch in the top row moves it, and so does the system
  appearance while the reader has not chosen.
- **The page** keeps clear of the clock, the notch, and the home indicator, and
  a tap on a link no longer flashes grey.
- **A flick** to the left turns forward and a flick to the right turns back, as
  the arrow keys do on a desk. A slow drag is a selection, and a diagonal is a
  scroll: neither turns the page.
- **No network.** The text, the notes, and the code are in the bundle, so the
  app reads in airplane mode. Nothing is sent anywhere: no account, no
  analytics, no request. App Store Connect's privacy answer is *Data Not
  Collected*.

## Committed and generated

Committed: the Xcode project, `Info.plist`, the Swift files, `CapApp-SPM`, the
icon and splash PNGs, `debug.xcconfig`, and the launch screen.

Generated and ignored: `ios/App/App/public` (the build), `ios/App/App/capacitor.config.json`
and `config.xml` (written by `cap sync`), `ios/App/CapApp-SPM/.build` and
`.swiftpm`, `ios/DerivedData`, and `xcuserdata`. The Xcode project itself is
committed: it is the app, not a copy of one.

## Tests

`src/reader/ios.test.ts` holds the two halves together:

- the folder the build writes is the folder the shell is handed, and the page is
  addressed relative to itself so the app can load it from its bundle;
- the bundle identifier in `capacitor.config.ts` is the one the Xcode project
  signs, the build scheme is the one the app target carries, and the name under
  the icon is the app's name;
- the status bar keeps `UIViewControllerBasedStatusBarAppearance`, without which
  the clock cannot be given its ink;
- every `@capacitor` plugin the page ships is in `Package.swift` and nothing else
  is, each plugin path exists in `node_modules`, and the Swift package pins the
  Capacitor that is installed;
- the icon and the splash exist at the size Xcode wants, the icon carries no
  transparency, the splash has a dark drawing, and the launch screen shows it;
- the icon is cut from the reader's mark, and Ulysses keeps its U.
