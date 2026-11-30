import { autorun, observable, toJS } from "mobx";
import storage from "store2";
import { LRUCache } from "lru-cache";

/**
 * Creates an observable store whose state is saved to and restored from local storage.
 * Function-valued properties of defaults and methods become the store's actions.
 */
export const persistentStore = (key, defaults, methods) => {
  const resolvedDefaults = defaults instanceof Function ? defaults() : defaults;

  // Earlier versions could save invalid numbers (NaN, serialized as null, or strings).
  // Convert such values to numbers or drop them, so that the default value applies.
  const sanitize = stored => {
    if (stored === null || typeof stored !== "object") {
      return stored;
    }
    const result = { ...stored };
    Object.keys(result).forEach(prop => {
      if (typeof resolvedDefaults?.[prop] !== "number") {
        return;
      }
      const value = result[prop];
      const number =
        typeof value === "string" && value.trim() !== ""
          ? Number(value)
          : value;
      if (typeof number === "number" && Number.isFinite(number)) {
        result[prop] = number;
      } else {
        delete result[prop];
      }
    });
    return result;
  };

  const backingStore = observable(
    Object.assign({}, resolvedDefaults, sanitize(storage.get(key)), methods, {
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
