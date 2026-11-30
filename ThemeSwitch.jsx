import React, { useEffect } from "react";

import { Classes } from "@blueprintjs/core";
import { observer } from "mobx-react-lite";
import { LightDarkSwitch } from "./LightDarkSwitch.jsx";
import { persistentStore } from "./store/persistent-store.js";

const isDarkSchemePreferred = () =>
  window.matchMedia("(prefers-color-scheme: dark)").matches;

export const themeStore = persistentStore(
  "uiConfig",
  {
    theme: isDarkSchemePreferred() ? "dark" : "light"
  },
  {
    flipTheme: () =>
      (themeStore.theme = themeStore.isDarkTheme() ? "light" : "dark"),
    isDarkTheme: () => themeStore.theme === "dark"
  }
);

export const ThemeSwitch = observer(() => {
  const updateTheme = () => {
    const classList = document.body.classList;
    if (themeStore.isDarkTheme()) {
      classList.remove("light");
      classList.add(Classes.DARK, "dark");
    } else {
      classList.remove(Classes.DARK, "dark");
      classList.add("light");
    }
  };

  const flipTheme = () => {
    themeStore.flipTheme();
    updateTheme();
  };

  // Set theme on initial render.
  useEffect(function () {
    updateTheme();
  }, []);

  const isDarkTheme = themeStore.isDarkTheme();
  return (
    <LightDarkSwitch
      className="ThemeSwitch"
      dark={isDarkTheme}
      onChange={flipTheme}
    />
  );
});
