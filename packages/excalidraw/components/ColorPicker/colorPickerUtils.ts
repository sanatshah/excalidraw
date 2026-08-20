import {
  isTransparent,
  MAX_CUSTOM_COLORS_USED_IN_CANVAS,
} from "@excalidraw/common";

import type { ExcalidrawElement } from "@excalidraw/element/types";

import type { ColorPickerColor, ColorPaletteCustom } from "@excalidraw/common";

import { atom } from "../../editor-jotai";

export const getColorNameAndShadeFromColor = ({
  palette,
  color,
}: {
  palette: ColorPaletteCustom;
  color: string | null;
}): {
  colorName: ColorPickerColor;
  shade: number | null;
} | null => {
  if (!color) {
    return null;
  }
  for (const [colorName, colorVal] of Object.entries(palette)) {
    if (Array.isArray(colorVal)) {
      const shade = colorVal.indexOf(color);
      if (shade > -1) {
        return { colorName: colorName as ColorPickerColor, shade };
      }
    } else if (colorVal === color) {
      return { colorName: colorName as ColorPickerColor, shade: null };
    }
  }
  return null;
};

export const colorPickerHotkeyBindings = [
  ["q", "w", "e", "r", "t"],
  ["a", "s", "d", "f", "g"],
  ["z", "x", "c", "v", "b"],
].flat();

export const isCustomColor = ({
  color,
  palette,
}: {
  color: string;
  palette: ColorPaletteCustom;
}) => {
  const paletteValues = Object.values(palette).flat();
  return !paletteValues.includes(color);
};

export const getMostUsedCustomColors = (
  elements: readonly ExcalidrawElement[],
  type: "elementBackground" | "elementStroke",
  palette: ColorPaletteCustom,
) => {
  const elementColorTypeMap = {
    elementBackground: "backgroundColor",
    elementStroke: "strokeColor",
  };

  const colors = elements.filter((element) => {
    if (element.isDeleted) {
      return false;
    }

    const color =
      element[elementColorTypeMap[type] as "backgroundColor" | "strokeColor"];

    // fully-transparent colors are "no color", not a reusable custom color
    // (matters for palettes that exclude `transparent`, e.g. bucket fill)
    return !isTransparent(color) && isCustomColor({ color, palette });
  });

  const colorCountMap = new Map<string, number>();
  colors.forEach((element) => {
    const color =
      element[elementColorTypeMap[type] as "backgroundColor" | "strokeColor"];
    if (colorCountMap.has(color)) {
      colorCountMap.set(color, colorCountMap.get(color)! + 1);
    } else {
      colorCountMap.set(color, 1);
    }
  });

  return [...colorCountMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .map((c) => c[0])
    .slice(0, MAX_CUSTOM_COLORS_USED_IN_CANVAS);
};

/** Flatten unique palette swatches, preserving palette order. */
export const getPaletteColors = (
  palette: ColorPaletteCustom,
  excludedColors?: readonly string[],
): string[] => {
  const colors: string[] = [];
  const seen = new Set<string>();

  for (const value of Object.values(palette)) {
    const entries = Array.isArray(value) ? value : [value];
    for (const color of entries) {
      if (excludedColors?.includes(color) || seen.has(color)) {
        continue;
      }
      seen.add(color);
      colors.push(color);
    }
  }

  return colors;
};

/**
 * Pick a random color from the given palette (not an unbounded hex).
 * Avoids re-selecting `currentColor` when another palette color is available.
 */
export const pickRandomPaletteColor = ({
  palette,
  currentColor,
  excludedColors,
  random = Math.random,
}: {
  palette: ColorPaletteCustom;
  currentColor?: string | null;
  excludedColors?: readonly string[];
  random?: () => number;
}): string | null => {
  const colors = getPaletteColors(palette, excludedColors);
  if (colors.length === 0) {
    return null;
  }

  const candidates =
    currentColor != null && colors.length > 1
      ? colors.filter((color) => color !== currentColor)
      : colors;

  const pool = candidates.length > 0 ? candidates : colors;
  return pool[Math.floor(random() * pool.length)] ?? null;
};

export type ActiveColorPickerSectionAtomType =
  | "custom"
  | "baseColors"
  | "shades"
  | "hex"
  | null;
export const activeColorPickerSectionAtom =
  atom<ActiveColorPickerSectionAtomType>(null);

export type ColorPickerType =
  | "canvasBackground"
  | "elementBackground"
  | "elementStroke";
