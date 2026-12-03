import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import config from "../../capacitor.config";
import vite from "../../vite.config";
import { faviconSvg, markDrawing } from "./mark";

/**
 * The iPhone app is the reader in a shell, and the two halves are kept in step
 * by hand: this build writes `dist/`, Capacitor hands it to the Xcode project,
 * and the bundle identifier, the icon, and the plugins live in both places.
 * These tests are the places where a rename in one half would leave the other
 * behind.
 */

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");

function read(path: string): string {
  return readFileSync(join(root, path), "utf8");
}

function bytes(path: string): Buffer {
  return readFileSync(join(root, path));
}

function exists(path: string): boolean {
  return existsSync(join(root, path));
}

/** A PNG's size and colour type, read from its header: 2 is RGB, 6 is RGBA. */
function png(path: string): { width: number; height: number; colourType: number } {
  const file = bytes(path);
  if (file.subarray(1, 4).toString() !== "PNG") throw new Error(`${path} is not a PNG`);
  return { width: file.readUInt32BE(16), height: file.readUInt32BE(20), colourType: file[25] };
}

const assets = "ios/App/App/Assets.xcassets";
const pbxproj = read("ios/App/App.xcodeproj/project.pbxproj");
const plist = read("ios/App/App/Info.plist");
const swift = read("ios/App/CapApp-SPM/Package.swift");
const plugins = Object.keys(
  (JSON.parse(read("package.json")) as { dependencies: Record<string, string> }).dependencies,
).filter((name) => name.startsWith("@capacitor/") && !["@capacitor/core", "@capacitor/ios"].includes(name));

/** `@capacitor/splash-screen` is the Swift package `CapacitorSplashScreen`. */
function swiftName(plugin: string): string {
  return (
    "Capacitor" +
    plugin
      .replace("@capacitor/", "")
      .split("-")
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join("")
  );
}

describe("the reader on a phone", () => {
  test("the shell hands the phone the folder the build writes", () => {
    expect(config.webDir).toBe("dist");
    expect(config.webDir).toBe(vite.build?.outDir);
  });

  test("the page is addressed relative to itself, and runs under the phone's furniture", () => {
    expect(vite.base).toBe("./");
    expect(read("index.html")).toContain("viewport-fit=cover");
    const css = read("src/reader/reader.css");
    for (const side of ["top", "right", "bottom", "left"]) {
      expect(css).toContain(`padding-${side}: calc(var(--page-`);
      expect(css).toContain(`env(safe-area-inset-${side})`);
    }
  });

  test("one bundle identifier and one scheme, in the config and in the Xcode project", () => {
    const signed = [...pbxproj.matchAll(/PRODUCT_BUNDLE_IDENTIFIER = ([^;]+);/g)].map((match) =>
      match[1].replace(/^"|"$/g, ""),
    );
    expect(signed.length).toBeGreaterThan(0);
    expect(new Set(signed)).toEqual(new Set([config.appId]));

    // `ios.scheme` is the Xcode build scheme, the one `cap run ios` passes to
    // xcodebuild — not the web view's URL scheme. It must name the app target,
    // and the scheme is committed so xcodebuild finds it before Xcode is opened.
    const target = /isa = PBXNativeTarget;[\s\S]*?name = ([^;]+);/.exec(pbxproj)?.[1] ?? "";
    expect(target).toBe(config.ios?.scheme ?? "App");
    const scheme = read(`ios/App/App.xcodeproj/xcshareddata/xcschemes/${target}.xcscheme`);
    expect(scheme).toContain(`BlueprintName = "${target}"`);
    expect(scheme).toContain(`BuildableName = "${target}.app"`);
  });

  test("the name under the icon is the app's name, and the app declares no encryption", () => {
    expect(plist).toMatch(
      new RegExp(`<key>CFBundleDisplayName</key>\\s*<string>${config.appName}</string>`),
    );
    expect(plist).toMatch(/<key>ITSAppUsesNonExemptEncryption<\/key>\s*<false\/>/);
    // The status bar plugin cannot give the clock its ink without this.
    expect(plist).toMatch(/<key>UIViewControllerBasedStatusBarAppearance<\/key>\s*<true\/>/);
  });

  test("every plugin the page ships is in the Swift package, and nothing else is", () => {
    expect(plugins.length).toBeGreaterThan(0);
    for (const plugin of plugins) {
      expect(swift).toContain(`.package(name: "${swiftName(plugin)}"`);
    }
    const packaged = [...swift.matchAll(/\.package\(name: "(Capacitor[^"]+)"/g)].map((match) => match[1]);
    expect(new Set(packaged)).toEqual(new Set(plugins.map(swiftName)));
  });

  test("the Swift package reads the plugins from the installed packages", () => {
    const local = [...swift.matchAll(/\.package\(name: "Capacitor[^"]+", path: "([^"]+)"/g)];
    expect(local.length).toBe(plugins.length);
    for (const [, path] of local) {
      expect(exists(join("ios/App/CapApp-SPM", path))).toBe(true);
    }
    const installed = JSON.parse(read("node_modules/@capacitor/ios/package.json")) as {
      version: string;
    };
    expect(swift).toContain(`exact: "${installed.version}"`);
  });

  test("the icon and the splash are there, at the size Xcode wants", () => {
    const icon = /"filename": "([^"]+)"/.exec(read(`${assets}/AppIcon.appiconset/Contents.json`))?.[1];
    expect(icon).toBeDefined();
    const drawn = png(`${assets}/AppIcon.appiconset/${icon}`);
    expect([drawn.width, drawn.height]).toEqual([1024, 1024]);
    // An App Store icon carries no transparency: the paper is painted in.
    expect(drawn.colourType).toBe(2);

    const splash = [...read(`${assets}/Splash.imageset/Contents.json`).matchAll(/"filename": "([^"]+)"/g)].map(
      (match) => match[1],
    );
    expect(splash.filter((file) => file.endsWith("-dark.png")).length).toBeGreaterThanOrEqual(3);
    for (const file of splash) {
      expect(exists(`${assets}/Splash.imageset/${file}`)).toBe(true);
    }
    const launch = png(`${assets}/Splash.imageset/Default@3x~universal~anyany.png`);
    expect([launch.width, launch.height]).toEqual([2732, 2732]);
    expect(read("ios/App/App/Base.lproj/LaunchScreen.storyboard")).toContain('image="Splash"');
  });

  test("the icon is cut from the reader's mark, and Ulysses keeps its U", () => {
    const drawn = / d="([^"]+)"/.exec(read("assets/logo.svg"))?.[1];
    expect(drawn).toBe(markDrawing());
    expect(faviconSvg("light")).toContain(drawn);
    expect(read("assets/logo-dark.svg")).toContain(drawn);
    expect(read("assets/logo.svg")).not.toContain(markDrawing("ulysses"));
  });
});
