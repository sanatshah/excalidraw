import {
  COLOR_PALETTE,
  DEFAULT_ELEMENT_STROKE_COLOR_PALETTE,
} from "@excalidraw/common";

import type { ColorPaletteCustom } from "@excalidraw/common";

import { getPaletteColors, pickRandomPaletteColor } from "./colorPickerUtils";

describe("getPaletteColors", () => {
  it("flattens unique palette colors in palette order", () => {
    const palette = {
      transparent: COLOR_PALETTE.transparent,
      red: COLOR_PALETTE.red,
      black: COLOR_PALETTE.black,
    } as ColorPaletteCustom;

    expect(getPaletteColors(palette)).toEqual([
      COLOR_PALETTE.transparent,
      ...COLOR_PALETTE.red,
      COLOR_PALETTE.black,
    ]);
  });

  it("skips excluded and duplicate colors", () => {
    const palette = {
      transparent: COLOR_PALETTE.transparent,
      white: COLOR_PALETTE.white,
      alsoWhite: COLOR_PALETTE.white,
    } as ColorPaletteCustom;

    expect(getPaletteColors(palette, [COLOR_PALETTE.transparent])).toEqual([
      COLOR_PALETTE.white,
    ]);
  });
});

describe("pickRandomPaletteColor", () => {
  const palette = DEFAULT_ELEMENT_STROKE_COLOR_PALETTE as ColorPaletteCustom;

  it("picks from the palette, not an unbounded hex", () => {
    const colors = getPaletteColors(palette);
    const picked = pickRandomPaletteColor({
      palette,
      random: () => 0,
    });

    expect(picked).toBe(colors[0]);
    expect(colors).toContain(picked);
  });

  it("avoids re-selecting the current color when another is available", () => {
    const colors = getPaletteColors(palette);
    const currentColor = colors[0];
    const picked = pickRandomPaletteColor({
      palette,
      currentColor,
      random: () => 0,
    });

    expect(picked).toBe(colors[1]);
    expect(picked).not.toBe(currentColor);
  });

  it("respects excluded colors", () => {
    const paletteWithFew = {
      transparent: COLOR_PALETTE.transparent,
      black: COLOR_PALETTE.black,
    } as ColorPaletteCustom;

    const picked = pickRandomPaletteColor({
      palette: paletteWithFew,
      excludedColors: [COLOR_PALETTE.transparent],
      random: () => 0,
    });

    expect(picked).toBe(COLOR_PALETTE.black);
  });

  it("returns null when every palette color is excluded", () => {
    const paletteWithOne = {
      transparent: COLOR_PALETTE.transparent,
    } as ColorPaletteCustom;

    expect(
      pickRandomPaletteColor({
        palette: paletteWithOne,
        excludedColors: [COLOR_PALETTE.transparent],
      }),
    ).toBe(null);
  });

  it("falls back to the current color when it is the only remaining option", () => {
    const paletteWithOne = {
      black: COLOR_PALETTE.black,
    } as ColorPaletteCustom;

    expect(
      pickRandomPaletteColor({
        palette: paletteWithOne,
        currentColor: COLOR_PALETTE.black,
        random: () => 0,
      }),
    ).toBe(COLOR_PALETTE.black);
  });
});
