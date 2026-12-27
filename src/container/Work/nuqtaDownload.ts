/** Shows the newest release. Used until the file itself is known, or when GitHub can't be asked. */
export const RELEASES_PAGE = "https://github.com/bahaayoussof/Nuqta/releases/latest";
const LATEST = "https://api.github.com/repos/bahaayoussof/Nuqta/releases/latest";
const FILES = "https://github.com/bahaayoussof/Nuqta/releases/download/";

/** The APK in a release, as GitHub describes it. Null when it holds none. */
export const apkIn = (release: unknown): string | null => {
  const assets = (release as { assets?: unknown } | null)?.assets;
  if (!Array.isArray(assets)) return null;
  const url = assets
    .map((a) => (a as { browser_download_url?: unknown } | null)?.browser_download_url)
    .find((u): u is string => typeof u === "string" && /\.apk$/i.test(u));
  return url?.startsWith(FILES) ? url : null;
};

/** The newest published APK. GitHub leaves drafts and prereleases out of "latest". */
export const latestApk = async (signal: AbortSignal): Promise<string | null> => {
  try {
    const answer = await fetch(LATEST, {
      signal,
      headers: { Accept: "application/vnd.github+json" },
    });
    return answer.ok ? apkIn(await answer.json()) : null;
  } catch {
    return null;
  }
};
