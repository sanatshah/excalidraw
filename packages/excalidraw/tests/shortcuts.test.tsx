import React from "react";
import { queryByTestId } from "@testing-library/react";

import { CODES, KEYS, THEME } from "@excalidraw/common";

import { getShortcutFromShortcutName } from "../actions/shortcuts";
import { t } from "../i18n";
import { Excalidraw } from "../index";

import { API } from "./helpers/api";
import { Keyboard } from "./helpers/ui";
import { getTextEditor } from "./queries/dom";
import { fireEvent, render, toggleMenu, waitFor } from "./test-utils";

const pressToggleThemeShortcut = (
  target: HTMLElement | Document | Window = document,
) => {
  Keyboard.withModifierKeys({ alt: true, shift: true }, () => {
    fireEvent.keyDown(target, {
      code: CODES.D,
      key: KEYS.D,
      ctrlKey: false,
      shiftKey: true,
      altKey: true,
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
    it("flips theme immediately and restores it on a second press", async () => {
      await render(<Excalidraw handleKeyboardGlobally />);

      expect(window.h.state.theme).toBe(THEME.LIGHT);

      pressToggleThemeShortcut();
      expect(window.h.state.theme).toBe(THEME.DARK);

      pressToggleThemeShortcut();
      expect(window.h.state.theme).toBe(THEME.LIGHT);
    });

    it("stays in sync with the mouse theme toggle", async () => {
      const { container } = await render(<Excalidraw handleKeyboardGlobally />);

      pressToggleThemeShortcut();
      expect(window.h.state.theme).toBe(THEME.DARK);

      toggleMenu(container);
      const menuToggle = queryByTestId(container, "toggle-dark-mode");
      expect(menuToggle?.textContent).toContain(t("buttons.lightMode"));

      fireEvent.click(menuToggle!);
      expect(window.h.state.theme).toBe(THEME.LIGHT);
      expect(menuToggle?.textContent).toContain(t("buttons.darkMode"));

      pressToggleThemeShortcut();
      expect(window.h.state.theme).toBe(THEME.DARK);
      expect(menuToggle?.textContent).toContain(t("buttons.lightMode"));
    });

    it("does not fire while the user is editing a text element", async () => {
      await render(<Excalidraw handleKeyboardGlobally />);

      const text = API.createElement({ type: "text", text: "hello" });
      API.setElements([text]);
      API.setSelectedElements([text]);
      Keyboard.keyPress(KEYS.ENTER);

      const editor = await getTextEditor();
      expect(window.h.state.editingTextElement?.id).toBe(text.id);
      expect(window.h.state.theme).toBe(THEME.LIGHT);

      pressToggleThemeShortcut(editor);
      expect(window.h.state.theme).toBe(THEME.LIGHT);
      expect(window.h.state.editingTextElement?.id).toBe(text.id);
    });

    it("lists the registered combo in the shortcuts cheatsheet", async () => {
      await render(<Excalidraw handleKeyboardGlobally />);

      Keyboard.keyPress(KEYS.QUESTION_MARK);

      const row = Array.from(
        document.querySelectorAll(
          ".HelpDialog__island--view .HelpDialog__shortcut",
        ),
      ).find((el) => el.textContent?.includes(t("labels.toggleTheme")));

      expect(row).toBeTruthy();
      expect(
        Array.from(row!.querySelectorAll("kbd")).map((kbd) => kbd.textContent),
      ).toEqual(getShortcutFromShortcutName("toggleTheme").split("+"));
    });

    it("persists through onThemeChange the same way the mouse toggle does", async () => {
      const onThemeChange = vi.fn();
      await render(
        <Excalidraw
          handleKeyboardGlobally
          theme={THEME.LIGHT}
          onThemeChange={onThemeChange}
        />,
      );

      pressToggleThemeShortcut();

      expect(onThemeChange).toHaveBeenCalledWith(THEME.DARK);
      expect(window.h.state.theme).toBe(THEME.LIGHT);
    });

    it("round-trips when the host controls theme via onThemeChange", async () => {
      const Host = () => {
        const [theme, setTheme] = React.useState<
          typeof THEME.LIGHT | typeof THEME.DARK
        >(THEME.LIGHT);
        return (
          <Excalidraw
            handleKeyboardGlobally
            theme={theme}
            onThemeChange={(next) => {
              if (next === THEME.LIGHT || next === THEME.DARK) {
                setTheme(next);
              }
            }}
          />
        );
      };

      await render(<Host />);

      expect(window.h.state.theme).toBe(THEME.LIGHT);
      pressToggleThemeShortcut();
      expect(window.h.state.theme).toBe(THEME.DARK);
      pressToggleThemeShortcut();
      expect(window.h.state.theme).toBe(THEME.LIGHT);
    });
  });
});
