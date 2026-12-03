import { Capacitor } from "@capacitor/core";

/**
 * The iPhone app is this page in a shell: Capacitor hands the built reader to a
 * WKWebView, and the shell's own furniture — the clock in the status bar, the
 * launch splash — has to keep up with a page that can be light or dark. The
 * browser has no shell, so everything here is a no-op there and no plugin is
 * loaded: `npm run dev` still runs on the page alone.
 */

/** The ink the shell should draw the clock in, named as the plugin names it. */
export type StatusInk = "DARK" | "LIGHT";

/**
 * Capacitor names a status bar style after its ink, not after the page: `DARK`
 * is light ink for a dark page, and `LIGHT` is dark ink for a light one. The
 * page's theme decides which one the clock gets.
 */
export function statusInk(dark: boolean): StatusInk {
  return dark ? "DARK" : "LIGHT";
}

/** True inside the phone app; false in a browser, which has no shell. */
export function inShell(): boolean {
  return Capacitor.isNativePlatform();
}

async function inkStatusBar(dark: boolean): Promise<void> {
  try {
    const { StatusBar, Style } = await import("@capacitor/status-bar");
    await StatusBar.setStyle({ style: statusInk(dark) === "DARK" ? Style.Dark : Style.Light });
  } catch {
    // No plugin, no status bar: the page still reads.
  }
}

/**
 * The first sitting is on the page: give the clock the ink of the theme that
 * painted it, then let the splash step aside. The splash also hides itself
 * after `launchShowDuration`, so a page that never gets here still opens.
 */
export async function startShell(dark: boolean): Promise<void> {
  if (!inShell()) return;
  await inkStatusBar(dark);
  try {
    const { SplashScreen } = await import("@capacitor/splash-screen");
    await SplashScreen.hide();
  } catch {
    // The splash is already gone, or there is none.
  }
}

/** The reader changed the theme, or the system did under the page. */
export async function syncShell(dark: boolean): Promise<void> {
  if (!inShell()) return;
  await inkStatusBar(dark);
}
