import { describe, expect, it } from "vitest";
import { apkIn } from "./nuqtaDownload";

const at = "https://github.com/bahaayoussof/Nuqta/releases/download/v1.1.0/";
const file = (url: unknown) => ({ browser_download_url: url });

describe("apkIn", () => {
  it("finds the app among the release's files", () => {
    const release = {
      assets: [file(`${at}nuqta-v1.1.0.apk.sha256`), file(`${at}nuqta-v1.1.0.apk`)],
    };
    expect(apkIn(release)).toBe(`${at}nuqta-v1.1.0.apk`);
  });

  it("gives nothing when the release has no app, or the file is somewhere else", () => {
    expect(apkIn({ assets: [file(`${at}notes.txt`), null, file(1)] })).toBeNull();
    expect(apkIn({ assets: [file("https://example.com/nuqta.apk")] })).toBeNull();
    expect(apkIn({ message: "rate limit" })).toBeNull();
    expect(apkIn(null)).toBeNull();
  });
});
