/** Nothing outlives the visit: the demo keeps everything in memory. */
const kept = new Map<string, string>([
  ["nuqta.language", document.documentElement.lang === "ar" ? "ar" : "en"],
  ["nuqta.lastSeenVersion", "1.1.0"],
]);
export default {
  getItem: async (k: string) => kept.get(k) ?? (k === "nuqta.appearance" ? null : "done"),
  setItem: async (k: string, v: string) => void kept.set(k, v),
  removeItem: async (k: string) => void kept.delete(k),
  multiGet: async (ks: string[]) => ks.map((k) => [k, kept.get(k) ?? null]),
};
