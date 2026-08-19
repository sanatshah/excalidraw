import React from "react";
import { queryByTestId } from "@testing-library/react";
import { vi } from "vitest";

import { CODES, KEYS, THEME } from "@excalidraw/common";

import { getShortcutFromShortcutName } from "../actions/shortcuts";
import { t } from "../i18n";
import { Excalidraw } from "../index";

import { API } from "./helpers/api";
import { Keyboard } from "./helpers/ui";
import { getTextEditor } from "./queries/dom";
import { fireEvent, render, toggleMenu, waitFor } from "./test-utils";

const { h } = window;

const pressToggleTheme = (target: HTMLElement | Document = document) => {
  Keyboard.withModifierKeys({ alt: true, shift: true }, () => {
    fireEvent.keyDown(target, {
      key: KEYS.D,
      code: CODES.D,
      altKey: true,
      shiftKey: true,
    });
  });
};

describe("shortcuts", () => {
  it("Clear canvas shortcut should display confirm dialog", async () => {
    await render(
      <Excalidraw
        initialData={{ elements: [API.createElement({ type: "rectangle" })] }}
        handleKeyboardGlobally
      />,
    );

    expect(window.h.elements.length).toBe(1);

    Keyboard.withModifierKeys({ ctrl: true }, () => {
      Keyboard.keyDown(KEYS.DELETE);
    });
    const confirmDialog = document.querySelector(".confirm-dialog")!;
    expect(confirmDialog).not.toBe(null);

    fireEvent.click(confirmDialog.querySelector('[aria-label="Confirm"]')!);

    await waitFor(() => {
      expect(window.h.elements[0].isDeleted).toBe(true);
    });
  });

  describe("toggle theme (EX-3)", () => {
    it("flips theme immediately and restores the previous theme on a second press", async () => {
      await render(<Excalidraw handleKeyboardGlobally autoFocus />);

      expect(h.state.theme).toBe(THEME.LIGHT);

      pressToggleTheme();
      expect(h.state.theme).toBe(THEME.DARK);

      pressToggleTheme();
      expect(h.state.theme).toBe(THEME.LIGHT);
    });

    it("stays in sync with the mouse toggle", async () => {
      const { container } = await render(
        <Excalidraw handleKeyboardGlobally autoFocus />,
      );

      pressToggleTheme();
      expect(h.state.theme).toBe(THEME.DARK);

      toggleMenu(container);
      fireEvent.click(queryByTestId(container, "toggle-dark-mode")!);
      expect(h.state.theme).toBe(THEME.LIGHT);

      pressToggleTheme();
      expect(h.state.theme).toBe(THEME.DARK);
    });

    it("does not fire while the user is editing a text element", async () => {
      await render(<Excalidraw handleKeyboardGlobally autoFocus />);

      const text = API.createElement({ type: "text", text: "hello" });
      API.setElements([text]);
      API.setSelectedElements([text]);
      Keyboard.keyPress(KEYS.ENTER);

      const editor = await getTextEditor();
      expect(h.state.editingTextElement?.id).toBe(text.id);
      expect(h.state.theme).toBe(THEME.LIGHT);

      pressToggleTheme(editor);
      expect(h.state.theme).toBe(THEME.LIGHT);
      expect(editor.value).toBe("hello");
    });

    it("lists the shortcut in the cheatsheet", async () => {
      await render(<Excalidraw handleKeyboardGlobally autoFocus />);

      API.setAppState({ openDialog: { name: "help" } });

      await waitFor(() => {
        expect(document.querySelector(".HelpDialog")).not.toBe(null);
      });

      const shortcutRow = Array.from(
        document.querySelectorAll(".HelpDialog__shortcut"),
      ).find((row) => row.textContent?.includes(t("labels.toggleTheme")));

      expect(shortcutRow).toBeTruthy();
      const kbdKeys = Array.from(shortcutRow!.querySelectorAll("kbd")).map(
        (kbd) => kbd.textContent,
      );
      expect(kbdKeys).toEqual(
        getShortcutFromShortcutName("toggleTheme").split("+"),
      );
    });

    it("calls onThemeChange instead of mutating theme when the host controls persistence", async () => {
      const onThemeChange = vi.fn();
      await render(
        <Excalidraw
          handleKeyboardGlobally
          autoFocus
          theme={THEME.LIGHT}
          onThemeChange={onThemeChange}
        />,
      );

      pressToggleTheme();

      expect(onThemeChange).toHaveBeenCalledWith(THEME.DARK);
      expect(h.state.theme).toBe(THEME.LIGHT);
    });

    it("still toggles theme in view mode", async () => {
      await render(
        <Excalidraw handleKeyboardGlobally autoFocus viewModeEnabled />,
      );

      expect(h.state.theme).toBe(THEME.LIGHT);
      pressToggleTheme();
      expect(h.state.theme).toBe(THEME.DARK);
    });
  });
});
