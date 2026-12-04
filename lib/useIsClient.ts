import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** true after hydration, false on the server: for portals and other browser-only output. */
export function useIsClient() {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}

/** Today's date as YYYY-MM-DD, read on the client only (stable for the day). */
export function useTodayKey() {
  return useSyncExternalStore(
    noop,
    () => {
      const d = new Date();
      return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    },
    () => null,
  );
}
