import { describe, expect, it, vi } from "vitest";

import { appPath, assetPath, normalizeBasePath } from "@/lib/base-path";

describe("static base paths", () => {
  it.each([
    [undefined, ""],
    ["", ""],
    ["/", ""],
    ["fretarium", "/fretarium"],
    ["/fretarium/", "/fretarium"],
    [" /fretarium/ ", "/fretarium"],
    ["/projects/fretarium/", "/projects/fretarium"],
  ])("normalizes %s", (input, expected) => {
    expect(normalizeBasePath(input)).toBe(expected);
  });

  it.each([
    "//fretarium//nested",
    "../fretarium",
    "/fretarium?preview=true",
    "/fretarium\\nested",
    "https://example.com",
  ])("rejects unsafe input %s", (input) => {
    expect(() => normalizeBasePath(input)).toThrow("NEXT_PUBLIC_BASE_PATH");
  });

  it("keeps the full nested build prefix in routes and assets", async () => {
    // The helpers read the build-time setting when their module is loaded.
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "/projects/fretarium/");
    vi.resetModules();

    try {
      const nested = await import("@/lib/base-path");
      expect(nested.appPath("/")).toBe("/projects/fretarium/");
      expect(nested.assetPath("manifest.webmanifest")).toBe(
        "/projects/fretarium/manifest.webmanifest",
      );
    } finally {
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  });

  it("builds route and asset paths from the current build value", () => {
    expect(appPath("/")).toMatch(/\/$/);
    expect(assetPath("manifest.webmanifest")).toMatch(/manifest\.webmanifest$/);
  });
});
