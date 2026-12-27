// Copies Nuqta's src folder into app/, at the commit package.json names.
import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const here = import.meta.dirname;
const { nuqta } = JSON.parse(readFileSync(join(here, "package.json"), "utf8"));
const clone = mkdtempSync(join(tmpdir(), "nuqta-"));
const git = (...args) =>
  execFileSync("git", ["-C", clone, ...args], { stdio: "inherit" });

git("init", "--quiet");
git("fetch", "--quiet", "--depth", "1", nuqta.repository, nuqta.commit);
git("checkout", "--quiet", "FETCH_HEAD");
rmSync(join(here, "app"), { recursive: true, force: true });
cpSync(join(clone, "src"), join(here, "app"), { recursive: true });
rmSync(clone, { recursive: true, force: true });
console.log(`Nuqta ${nuqta.branch} at ${nuqta.commit.slice(0, 7)} is in app/`);
