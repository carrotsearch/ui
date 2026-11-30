import { autorun, observable, toJS } from "mobx";
import storage from "store2";
import { LRUCache } from "lru-cache";

/**
 * Creates an observable store whose state is saved to and restored from local storage.
 * Function-valued properties of defaults and methods become the store's actions.
 */
export const persistentStore = (key, defaults, methods) => {
  const resolvedDefaults = defaults instanceof Function ? defaults() : defaults;

  const backingStore = observable(
    Object.assign({}, resolvedDefaults, storage.get(key), methods, {
      resetToDefaults: () => {
        // Assume a flat object for now
        Object.keys(resolvedDefaults).forEach(prop => {
          if (typeof resolvedDefaults[prop] !== "function") {
            backingStore[prop] = resolvedDefaults[prop];
          }
        });
      },
      getDefaults: () => resolvedDefaults
    })
  );

  autorun(function () {
    storage.set(key, toJS(backingStore));
  });

  return backingStore;
};

export const persistentLruStore = (
  storeKey,
  itemKey,
  itemValue,
  maxItems = 1024
) => {
  const items = new LRUCache({ max: maxItems });
  try {
    items.load(storage.get(storeKey) || []);
  } catch (e) {
    // Ignore entries saved in an incompatible format.
    items.clear();
  }

  autorun(() => {
    const value = itemValue();
    if (value) {
      const computedKey = itemKey(value);
      if (computedKey) {
        items.set(computedKey, toJS(value));
        storage.set(storeKey, items.dump());
      }
    }
  });
  return items;
};

export const clearAllPersistentState = () => storage.clear();
