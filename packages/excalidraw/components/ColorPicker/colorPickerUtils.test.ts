import {
  COLOR_PALETTE,
  DEFAULT_ELEMENT_STROKE_COLOR_PALETTE,
} from "@excalidraw/common";

import type { ColorPaletteCustom } from "@excalidraw/common";

import { pickRandomPaletteColor } from "./colorPickerUtils";

describe("pickRandomPaletteColor", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns a shade from a flattened palette", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);

    const palette = {
      red: COLOR_PALETTE.red,
      blue: COLOR_PALETTE.blue,
    } as ColorPaletteCustom;

    const color = pickRandomPaletteColor({
      palette,
      currentColor: null,
    });

    expect(color).toBe(COLOR_PALETTE.red[0]);
  });

  it("excludes transparent by default", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);

    const palette = {
      transparent: COLOR_PALETTE.transparent,
      red: "#ff0000",
    } as ColorPaletteCustom;

    const color = pickRandomPaletteColor({
      palette,
      currentColor: null,
    });

    expect(color).toBe("#ff0000");
  });

  it("respects excludedColors", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);

    const palette = {
      transparent: COLOR_PALETTE.transparent,
      red: "#ff0000",
      blue: "#0000ff",
    } as ColorPaletteCustom;

    const color = pickRandomPaletteColor({
      palette,
      currentColor: null,
      excludedColors: ["#ff0000"],
    });

    expect(color).toBe("#0000ff");
  });

  it("avoids the current color when another choice exists", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);

    const palette = {
      red: "#ff0000",
      blue: "#0000ff",
    } as ColorPaletteCustom;

    const color = pickRandomPaletteColor({
      palette,
      currentColor: "#ff0000",
    });

    expect(color).toBe("#0000ff");
  });

  it("returns the only candidate when current color is the sole option", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);

    const palette = { red: "#ff0000" } as ColorPaletteCustom;

    const color = pickRandomPaletteColor({
      palette,
      currentColor: "#ff0000",
    });

    expect(color).toBe("#ff0000");
  });

  it("returns null when every color is excluded", () => {
    const palette = {
      transparent: COLOR_PALETTE.transparent,
    } as ColorPaletteCustom;

    expect(
      pickRandomPaletteColor({
        palette,
        currentColor: null,
      }),
    ).toBe(null);
  });

  it("deduplicates flattened palette entries", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.99);

    const color = pickRandomPaletteColor({
      palette: DEFAULT_ELEMENT_STROKE_COLOR_PALETTE as ColorPaletteCustom,
      currentColor: null,
    });

    const flattened = [
      ...new Set(Object.values(DEFAULT_ELEMENT_STROKE_COLOR_PALETTE).flat()),
    ].filter((entry) => entry !== COLOR_PALETTE.transparent);

    expect(flattened).toContain(color);
  });
});
