import { useSyncExternalStore } from "react";
import { demoNote } from "./note";
export * from "react-native-web";

type Scheme = "light" | "dark";
const media = window.matchMedia?.("(prefers-color-scheme: dark)");
let chosen: Scheme | null = null;
const ears = new Set<() => void>();
const now = (): Scheme =>
  chosen ??
  (document.documentElement.dataset.system as Scheme) ??
  (media?.matches ? "dark" : "light");
const tell = () => {
  document.documentElement.dataset.scheme = now();
  ears.forEach((f) => f());
};
export const systemScheme = (s: Scheme) => {
  document.documentElement.dataset.system = s;
  tell();
};
export const Appearance = {
  getColorScheme: now,
  setColorScheme: (s: string) => {
    chosen = s === "light" || s === "dark" ? s : null;
    tell();
  },
  addChangeListener: (f: (p: { colorScheme: Scheme }) => void) => {
    const g = () => f({ colorScheme: now() });
    ears.add(g);
    return { remove: () => ears.delete(g) };
  },
};
export const useColorScheme = () =>
  useSyncExternalStore((f) => {
    ears.add(f);
    return () => ears.delete(f);
  }, now);
export const Linking = {
  openURL: async (url: string) => {
    if (/^https:/.test(url)) window.open(url, "_blank", "noopener");
    else demoNote();
  },
  canOpenURL: async () => true,
  addEventListener: () => ({ remove() {} }),
  getInitialURL: async () => null,
};
export const BackHandler = { addEventListener: () => ({ remove() {} }), exitApp() {} };
// The app moves the caret with React Native's name for it.
(
  HTMLInputElement.prototype as unknown as {
    setSelection: (a: number, b: number) => void;
  }
).setSelection = function (this: HTMLInputElement, a: number, b: number) {
  this.setSelectionRange(a, b);
};
/** A share sheet belongs to the phone. */
export const Share = {
  share: async () => {
    demoNote();
    return { action: "dismissedAction" };
  },
};
