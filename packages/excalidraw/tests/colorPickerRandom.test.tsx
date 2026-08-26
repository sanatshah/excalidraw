import {
  DEFAULT_ELEMENT_BACKGROUND_COLOR_PALETTE,
  DEFAULT_ELEMENT_STROKE_COLOR_PALETTE,
} from "@excalidraw/common";

import type { ColorPaletteCustom } from "@excalidraw/common";

import {
  getPaletteColors,
  pickRandomPaletteColor,
} from "../components/ColorPicker/colorPickerUtils";
import { Excalidraw } from "../index";

import { API } from "./helpers/api";
import { UI } from "./helpers/ui";
import { fireEvent, render, waitFor } from "./test-utils";

const { h } = window;

const installResizeObserver = () => {
  (global as any).ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
};

const openColorPicker = async (type: "elementStroke" | "elementBackground") => {
  const trigger = document.querySelector(
    `[data-openpopup="${type}"]`,
  ) as HTMLButtonElement;
  expect(trigger).toBeTruthy();
  fireEvent.click(trigger);

  await waitFor(() => {
    expect(
      document.querySelector('[data-testid="color-picker-random"]'),
    ).toBeTruthy();
  });
};

const clickRandom = () => {
  const button = document.querySelector(
    '[data-testid="color-picker-random"]',
  ) as HTMLButtonElement;
  expect(button).toBeTruthy();
  fireEvent.click(button);
};

describe("color picker random control", () => {
  beforeEach(() => {
    installResizeObserver();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("is visible in the stroke and background pickers", async () => {
    await render(<Excalidraw />);
    UI.clickTool("rectangle");

    await openColorPicker("elementStroke");
    expect(
      document.querySelector('[data-testid="color-picker-random"]'),
    ).toBeTruthy();

    fireEvent.click(
      document.querySelector(
        '[data-openpopup="elementBackground"]',
      ) as HTMLButtonElement,
    );
    await waitFor(() => {
      expect(
        document.querySelector('[data-testid="color-picker-random"]'),
      ).toBeTruthy();
    });
  });

  it("applies a palette color to currentItemStrokeColor", async () => {
    await render(<Excalidraw />);
    UI.clickTool("rectangle");

    const palette = DEFAULT_ELEMENT_STROKE_COLOR_PALETTE as ColorPaletteCustom;
    const expected = pickRandomPaletteColor({
      palette,
      currentColor: h.state.currentItemStrokeColor,
      random: () => 0,
    });
    vi.spyOn(Math, "random").mockReturnValue(0);

    await openColorPicker("elementStroke");
    clickRandom();

    await waitFor(() => {
      expect(h.state.currentItemStrokeColor).toBe(expected);
    });
    expect(getPaletteColors(palette)).toContain(h.state.currentItemStrokeColor);
  });

  it("applies a palette color to currentItemBackgroundColor", async () => {
    await render(<Excalidraw />);
    UI.clickTool("rectangle");

    const palette =
      DEFAULT_ELEMENT_BACKGROUND_COLOR_PALETTE as ColorPaletteCustom;
    const expected = pickRandomPaletteColor({
      palette,
      currentColor: h.state.currentItemBackgroundColor,
      random: () => 0,
    });
    vi.spyOn(Math, "random").mockReturnValue(0);

    await openColorPicker("elementBackground");
    clickRandom();

    await waitFor(() => {
      expect(h.state.currentItemBackgroundColor).toBe(expected);
    });
  });

  it("uses the randomly selected stroke color for the next drawn shape", async () => {
    await render(<Excalidraw />);
    UI.clickTool("rectangle");

    const expected = pickRandomPaletteColor({
      palette: DEFAULT_ELEMENT_STROKE_COLOR_PALETTE as ColorPaletteCustom,
      currentColor: h.state.currentItemStrokeColor,
      random: () => 0,
    });
    vi.spyOn(Math, "random").mockReturnValue(0);

    await openColorPicker("elementStroke");
    clickRandom();

    await waitFor(() => {
      expect(h.state.currentItemStrokeColor).toBe(expected);
    });

    const rect = UI.createElement("rectangle", { x: 20, y: 20, size: 40 });
    expect(rect.strokeColor).toBe(expected);
  });

  it("picks a different palette color on consecutive clicks", async () => {
    await render(<Excalidraw />);
    UI.clickTool("rectangle");

    const palette = DEFAULT_ELEMENT_STROKE_COLOR_PALETTE as ColorPaletteCustom;
    const first = pickRandomPaletteColor({
      palette,
      currentColor: h.state.currentItemStrokeColor,
      random: () => 0,
    });
    const second = pickRandomPaletteColor({
      palette,
      currentColor: first,
      random: () => 0.9,
    });
    expect(first).not.toBe(second);

    const randomSpy = vi.spyOn(Math, "random");
    randomSpy.mockReturnValueOnce(0);

    await openColorPicker("elementStroke");
    clickRandom();

    await waitFor(() => {
      expect(h.state.currentItemStrokeColor).toBe(first);
    });

    randomSpy.mockReturnValueOnce(0.9);
    clickRandom();

    await waitFor(() => {
      expect(h.state.currentItemStrokeColor).toBe(second);
    });
  });

  it("does not break palette hotkeys", async () => {
    await render(<Excalidraw />);
    UI.clickTool("rectangle");

    API.setAppState({ currentItemStrokeColor: "#1e1e1e" });
    await openColorPicker("elementStroke");

    const picker = document.querySelector(
      ".color-picker-content",
    ) as HTMLDivElement;
    expect(picker).toBeTruthy();

    fireEvent.keyDown(picker, { key: "w" });

    await waitFor(() => {
      expect(h.state.currentItemStrokeColor).toBe("#ffffff");
    });
  });
});
