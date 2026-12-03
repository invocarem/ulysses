import { SplashScreen } from "@capacitor/splash-screen";
import { StatusBar } from "@capacitor/status-bar";
import { inShell, startShell, statusInk, syncShell } from "./native";

/**
 * The shell is only real inside the app, so the phone is a flag and the two
 * plugins are recorded: what the page asks of the status bar and the splash is
 * the whole of the shell's work.
 */
const phone = vi.hoisted(() => ({ native: false }));

vi.mock("@capacitor/core", () => ({
  Capacitor: { isNativePlatform: () => phone.native },
}));

vi.mock("@capacitor/status-bar", () => ({
  StatusBar: { setStyle: vi.fn(() => Promise.resolve()) },
  Style: { Dark: "DARK", Light: "LIGHT" },
}));

vi.mock("@capacitor/splash-screen", () => ({
  SplashScreen: { hide: vi.fn(() => Promise.resolve()) },
}));

const setStyle = vi.mocked(StatusBar.setStyle);
const hide = vi.mocked(SplashScreen.hide);

beforeEach(() => {
  phone.native = false;
  setStyle.mockClear();
  hide.mockClear();
});

describe("the shell around the page", () => {
  test("the clock's ink is named for the page under it", () => {
    // Capacitor names the styles after the ink, not the page: DARK is light
    // ink for a dark page.
    expect(statusInk(true)).toBe("DARK");
    expect(statusInk(false)).toBe("LIGHT");
  });

  test("in the app, a dark page gives the clock light ink, then the splash goes", async () => {
    phone.native = true;
    await startShell(true);
    expect(setStyle).toHaveBeenCalledWith({ style: "DARK" });
    expect(hide).toHaveBeenCalledTimes(1);
  });

  test("a light page gives the clock dark ink", async () => {
    phone.native = true;
    await syncShell(false);
    expect(setStyle).toHaveBeenCalledWith({ style: "LIGHT" });
    expect(hide).not.toHaveBeenCalled();
  });

  test("a browser has no shell, and asking it for one is quiet", async () => {
    expect(inShell()).toBe(false);
    await expect(startShell(true)).resolves.toBeUndefined();
    await syncShell(false);
    expect(setStyle).not.toHaveBeenCalled();
    expect(hide).not.toHaveBeenCalled();
  });
});
