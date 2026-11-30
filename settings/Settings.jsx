import React, { createContext } from "react";

import { DeferredGroups, Group } from "./Group.jsx";
import { isEmpty } from "../lang/objects.js";
import { runInAction } from "mobx";
import { persistentStore } from "../store/persistent-store.js";

export { addFactory } from "./Group.jsx";

import { checkSearchMatch, prepareSearchTarget } from "../fuzzysearch.js";
import { SettingsConfig } from "./Setting";

export const Settings = ({
  settings,
  get,
  set,
  defer = false,
  timeout,
  search,
  inlineDescription = false
}) => {
  return (
    <SettingsConfig.Provider value={{ inlineDescription: inlineDescription }}>
      {defer ? (
        <DeferredGroups
          className="Settings"
          setting={settings}
          set={set}
          get={get}
          timeout={timeout}
          search={search}
        />
      ) : (
        <Group
          className="Settings"
          setting={settings}
          set={set}
          get={get}
          search={search}
        />
      )}
    </SettingsConfig.Provider>
  );
};

export const forEachSetting = (settings, cb) => {
  settings.forEach(s => {
    cb(s);
    if (s.type === "group") {
      forEachSetting(s.settings, cb);
    }
  });
};

/**
 * Redefines the "visible" property of the provided {@param settings} to check if the
 * setting has an "advanced" property and hide the setting if {@param isAdvancedVisible}
 * return true. If a setting already had the "visible" property defined, it will be
 * taken in conjunction with the advanced visibility flag.
 */
export const addAdvancedSettingsVisibility = (settings, isAdvancedVisible) => {
  forEachSetting(settings, s => {
    if (s.advanced) {
      const visibilityFn = s.visible;
      s.visible = arg => {
        return (
          (s.advanced || false) === isAdvancedVisible() &&
          (!visibilityFn || visibilityFn(arg))
        );
      };
    }
  });
};

/**
 * Returns true if a setting matches the search phrase. For setting groups,
 * we check the group label, description and any of the child settings
 * for matches.
 */
const checkSettingSearchMatch = (setting, search) => {
  if (setting.settings) {
    if (checkSearchMatch(search, setting.labelSearchTarget)) {
      return true;
    }

    if (
      setting.descriptionSearchTarget &&
      checkSearchMatch(search, setting.descriptionSearchTarget)
    ) {
      return true;
    }

    for (let i = 0; i < setting.settings.length; i++) {
      if (checkSettingSearchMatch(setting.settings[i], search)) {
        return true;
      }
    }

    return false;
  } else {
    return checkSearchMatch(search, setting.labelSearchTarget);
  }
};

export const addSettingsSearch = (settings, searchStringProvider) => {
  forEachSetting(settings, s => {
    s.labelSearchTarget = prepareSearchTarget(s.label);
    if (s.settings && s.description) {
      s.descriptionSearchTarget = prepareSearchTarget(s.description);
    }

    const visibilityFn = s.visible;
    s.visible = ignoreSearch => {
      let visible;

      if (ignoreSearch) {
        visible = true;
      } else {
        const search = searchStringProvider();
        if (!search) {
          visible = true;
        } else {
          visible = checkSettingSearchMatch(s, search);
        }
      }

      return visible && (!visibilityFn || visibilityFn());
    };
  });
};

export const addGroupFolding = (settings, key) => {
  const foldingStore = persistentStore(key, {});
  const isGroupFolded = s => foldingStore[s.id];
  const setGroupFolded = (s, folded) =>
    runInAction(() => {
      foldingStore[s.id] = folded;
    });

  const foldableGroups = [];
  forEachSetting(settings, s => {
    if (s.type === "group" && !isEmpty(s.label)) {
      foldableGroups.push(s);
      s.folded = () => {
        return isGroupFolded(s);
      };
      s.onHeaderClick = () => {
        setGroupFolded(s, !isGroupFolded(s));
      };
    }
  });

  const isAllFolded = () => foldableGroups.every(g => foldingStore[g.id]);
  const setFolding = folded => {
    runInAction(() => {
      foldableGroups.forEach(g => {
        foldingStore[g.id] = folded;
      });
    });
  };
  const foldAll = () => setFolding(true);
  const expandAll = () => setFolding(false);

  return { isAllFolded, foldAll, expandAll };
};
