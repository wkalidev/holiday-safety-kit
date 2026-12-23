import { useSyncExternalStore } from "react";

/**
 * A small shelf that lives in this page only. It survives a change of language,
 * and disappears when the page is refreshed or closed.
 */
export function inMemory<T extends object>(blank: T) {
  let value = blank;
  const listeners = new Set<() => void>();
  const subscribe = (notify: () => void) => {
    listeners.add(notify);
    return () => listeners.delete(notify);
  };
  return {
    update(change: Partial<T>) {
      value = { ...value, ...change };
      listeners.forEach((notify) => notify());
    },
    use: () => useSyncExternalStore(subscribe, () => value, () => blank),
  };
}
