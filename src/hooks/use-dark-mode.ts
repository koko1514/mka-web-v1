import { useSyncExternalStore } from "react";

const KEY = "siteDarkMode";
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useDarkMode = () => {
  const isDark = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(KEY) === "true",
    () => false,
  );

  const toggle = () => {
    localStorage.setItem(KEY, String(!isDark));
    listeners.forEach((listener) => listener());
  };

  return { isDark, toggle };
};
