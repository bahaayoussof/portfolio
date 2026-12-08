// Injects the prerendered homepage into dist/index.html so crawlers and
// first paint get real content instead of an empty #root.
import { readFile, writeFile, rm } from "node:fs/promises";

const { render } = await import("../dist-ssr/entry-server.js");

const file = "dist/index.html";
const template = await readFile(file, "utf8");
const placeholder = '<div id="root"></div>';
if (!template.includes(placeholder))
  throw new Error(`${placeholder} not found in ${file}`);

const appHtml = await render();
if (!appHtml.includes("<h1")) throw new Error("Prerendered HTML has no <h1>; aborting");
if (appHtml.includes('<template id="B:'))
  throw new Error("Prerender emitted a pending Suspense boundary");

await writeFile(file, template.replace(placeholder, `<div id="root">${appHtml}</div>`));
await rm("dist-ssr", { recursive: true, force: true });
console.log(`Prerendered ${file} (${appHtml.length} chars of app HTML)`);
