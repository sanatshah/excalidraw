import {
  COLOR_PALETTE,
  DEFAULT_ELEMENT_BACKGROUND_COLOR_PALETTE,
  DEFAULT_ELEMENT_STROKE_COLOR_PALETTE,
} from "@excalidraw/common";

import { Excalidraw } from "../index";

import { API } from "./helpers/api";
import { UI } from "./helpers/ui";
import {
  fireEvent,
  render,
  togglePopover,
  waitFor,
} from "./test-utils";

const { h } = window;

const paletteColors = (palette: Record<string, string | readonly string[]>) =>
  [
    ...new Set(
      Object.values(palette)
        .flat()
        .filter((color) => color !== COLOR_PALETTE.transparent),
    ),
  ];

const clickRandomColor = () => {
  const button = document.querySelector(
    '[data-testid="color-picker-random"]',
  ) as HTMLButtonElement;
  expect(button).toBeTruthy();
  fireEvent.click(button);
};

describe("color picker random button", () => {
  beforeEach(async () => {
    await render(<Excalidraw />);
    UI.clickTool("rectangle");
  });

  it("updates stroke color from the stroke palette", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5);

    togglePopover("Stroke");
    await waitFor(() => {
      expect(
        document.querySelector('[data-testid="color-picker-random"]'),
      ).toBeTruthy();
    });

    clickRandomColor();

    const strokeColors = paletteColors(DEFAULT_ELEMENT_STROKE_COLOR_PALETTE);
    expect(strokeColors).toContain(h.state.currentItemStrokeColor);
    expect(h.state.currentItemStrokeColor).not.toBe(COLOR_PALETTE.transparent);
  });

  it("updates background color from the background palette", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5);

    togglePopover("Background");
    await waitFor(() => {
      expect(
        document.querySelector('[data-testid="color-picker-random"]'),
      ).toBeTruthy();
    });

    clickRandomColor();

    const backgroundColors = paletteColors(
      DEFAULT_ELEMENT_BACKGROUND_COLOR_PALETTE,
    );
    expect(backgroundColors).toContain(h.state.currentItemBackgroundColor);
  });

  it("applies the random stroke color to the next drawn shape", async () => {
    API.setAppState({
      currentItemStrokeColor: COLOR_PALETTE.black,
    });

    vi.spyOn(Math, "random").mockReturnValue(0);

    togglePopover("Stroke");
    await waitFor(() => {
      expect(
        document.querySelector('[data-testid="color-picker-random"]'),
      ).toBeTruthy();
    });
    clickRandomColor();

    const strokeColors = paletteColors(DEFAULT_ELEMENT_STROKE_COLOR_PALETTE);
    expect(strokeColors).toContain(h.state.currentItemStrokeColor);

    const rect = UI.createElement("rectangle", { x: 10, y: 10, size: 50 });
    expect(rect.strokeColor).toBe(h.state.currentItemStrokeColor);
  });

  it("applies the random background color to the next drawn shape", async () => {
    API.setAppState({
      currentItemBackgroundColor: COLOR_PALETTE.white,
    });

    vi.spyOn(Math, "random").mockReturnValue(0);

    togglePopover("Background");
    await waitFor(() => {
      expect(
        document.querySelector('[data-testid="color-picker-random"]'),
      ).toBeTruthy();
    });
    clickRandomColor();

    const backgroundColors = paletteColors(
      DEFAULT_ELEMENT_BACKGROUND_COLOR_PALETTE,
    );
    expect(backgroundColors).toContain(h.state.currentItemBackgroundColor);

    const rect = UI.createElement("rectangle", { x: 80, y: 80, size: 50 });
    expect(rect.backgroundColor).toBe(h.state.currentItemBackgroundColor);
  });
});
