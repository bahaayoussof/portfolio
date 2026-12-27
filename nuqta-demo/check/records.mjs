import { open, wait } from "./open.mjs";
const { w, doc, errs } = await open();
let bad = 0;
const cl = (s) => s.replace(/[\u2066-\u2069\u200e\u200f]/g, "");
const shown = (e) => {
  for (let x = e; x && x.nodeType === 1; x = x.parentElement)
    if (
      x.style.display === "none" ||
      x.getAttribute("aria-hidden") === "true" ||
      x.hasAttribute("inert")
    )
      return false;
  return true;
};
const btns = () =>
  [
    ...doc.body.querySelectorAll(
      'button,[role=button],[role=radio],[role=tab],[role=link],[tabindex="0"]',
    ),
  ].filter((e) => shown(e) && !/INPUT|TEXTAREA/.test(e.tagName));
const nm = (e) => cl(e.getAttribute("aria-label") ?? e.textContent);
const press = async (want) => {
  const hit =
    btns()
      .filter((e) => nm(e) === want)
      .at(-1) ??
    btns()
      .filter((e) => nm(e).includes(want))
      .at(-1);
  if (!hit) {
    console.log("   none:", want, "|", btns().map(nm).slice(-14).join(" / "));
    bad++;
    return;
  }
  hit.dispatchEvent(new w.MouseEvent("click", { bubbles: true, cancelable: true }));
  await wait(480);
};
const text = () =>
  cl(
    [...doc.body.children]
      .filter((e) => e.tagName === "DIV")
      .map((e) => e.textContent)
      .join("|"),
  );
const ok = (n, c, x = "") => {
  console.log(c ? "ok  " : "FAIL", n, c ? "" : x);
  if (!c) bad++;
};
const fields = () => [...doc.body.querySelectorAll("input,textarea")].filter(shown);
const type = async (el, v) => {
  el.focus();
  const P = el.tagName === "TEXTAREA" ? w.HTMLTextAreaElement : w.HTMLInputElement;
  Object.getOwnPropertyDescriptor(P.prototype, "value").set.call(el, v);
  el.dispatchEvent(new w.Event("input", { bubbles: true }));
  await wait(200);
};
await press("Add");
await press("Person");
console.log(
  "   fields",
  fields().map((e) => e.getAttribute("aria-label") ?? e.placeholder),
);
await type(fields()[0], "Laila Samir");
await press("Save");
await wait(500);
await wait(1);
await press("Home").catch(() => {});
if (!/Your summary/.test(text())) bad++;
await press("People");
ok("person listed", /All \(6\)/.test(text()), text().slice(0, 200));
await press("Occasions");
await press("Occasion");
console.log(
  "   after add on occasions:",
  btns().map(nm).slice(-8).join(" / "),
  fields().length,
);
if (fields().length) {
  await type(
    fields().at(-1).tagName === "TEXTAREA"
      ? fields()[0]
      : (fields().find((f) => !/earch/.test(f.placeholder ?? "")) ?? fields()[0]),
    "Laila's graduation",
  );
  await press("Occasion type");
  console.log("   types", btns().map(nm).slice(-7).join(" / "));
  await press("Birthday").catch(() => {});
  await press("Save");
  await wait(500);
  ok("new occasion", /Laila's graduation/.test(text()), text().slice(-300));
}
await press("Transactions");
await press("Sara Ali, Yousef's");
await press("Edit");
await wait(300);
const am = fields()[0];
await type(am, "3000");
ok("typed", am.value.replace(",", "") === "3000", am.value);
await press("Date");
console.log("   date sheet:", btns().map(nm).slice(-12).join(" / "));
await press("Close");
await press("Save");
await wait(700);
ok("edited", /3,000/.test(text()), text().slice(-300));
await press("Delete");
console.log("   confirm:", text().slice(-160));
await press("Delete");
await wait(800);
await press("Home").catch(() => {});
ok("deleted: owe 750", /You owe750/.test(text()), text().slice(0, 200));
await press("Settings");
await press("App tour");
await wait(900);
console.log("   tour:", text().slice(-260), "|", btns().map(nm).slice(-4).join(" / "));
console.log(
  "errors",
  [...new Set(errs)]
    .filter((e) => !/useNativeDriver/.test(e))
    .slice(0, 5)
    .join("\n--\n") || "none",
);
// random presses over the whole app
let s = 7;
const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
const before = errs.length;
const seen = new Set();
w.open = () => null;
for (let i = 0; i < 260; i++) {
  const b = btns();
  if (!b.length) {
    console.log("stuck at", i, text().slice(-200));
    bad++;
    break;
  }
  const e = b[Math.floor(rnd() * b.length)];
  seen.add(nm(e).slice(0, 30));
  e.dispatchEvent(new w.MouseEvent("click", { bubbles: true, cancelable: true }));
  await wait(130);
}
console.log(
  "pressed",
  seen.size,
  "different things; errors",
  [...new Set(errs.slice(before))].slice(0, 4).join("\n--\n") || "none",
);
console.log("end", text().slice(0, 100));
console.log(bad ? bad + " failed" : "all passed");
process.exit(bad ? 1 : 0);
