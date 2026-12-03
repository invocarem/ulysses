import type { CapacitorConfig } from "@capacitor/cli";

/**
 * The iPhone app is this reader in a Capacitor shell: the same page, the same
 * text, and the same notes, built into `dist/` and copied into the Xcode
 * project under `ios/`. Nothing is written twice, so a change to the reader
 * reaches the phone with `npm run cap:sync`.
 *
 * The page paints its own paper edge to edge, so the web view runs under the
 * status bar and the safe-area padding in `reader.css` keeps the text clear of
 * it. `src/reader/native.ts` sets the status bar's ink whenever the theme
 * changes; the values here are only what the first paint sees.
 *
 * There is no `ios.scheme` here on purpose: that is the Xcode *build* scheme,
 * not the web view's URL scheme, and the project's scheme is `App`.
 */
const config: CapacitorConfig = {
  appId: "com.invocarem.joyce",
  appName: "Joyce",
  webDir: "dist",
  ios: {
    contentInset: "never",
    preferredContentMode: "mobile",
  },
  plugins: {
    StatusBar: {
      overlaysWebView: true,
      style: "DEFAULT",
    },
    SplashScreen: {
      backgroundColor: "#f3efe4",
      launchAutoHide: true,
      launchShowDuration: 1500,
    },
  },
};

export default config;
