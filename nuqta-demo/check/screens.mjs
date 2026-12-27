import { open, wait } from "./open.mjs";
const { w, doc, errs } = await open();
let bad = 0;
const top = () =>
  [...doc.querySelectorAll(".page:not(.out)")].at(-1) ?? doc.getElementById("root");
const shown = (e) => {
  for (let x = e; x && x.nodeType === 1; x = x.parentElement)
    if (
      x.style.display === "none" ||
      x.getAttribute("aria-hidden") === "true" ||
      w.getComputedStyle(x).display === "none"
    )
      return false;
  return true;
};
const text = (r = top()) => {
  const out = [];
  const it = doc.createTreeWalker(r, 4);
  while (it.nextNode())
    if (shown(it.currentNode.parentElement)) out.push(it.currentNode.data);
  return out.join("|").replace(/[\u2066-\u2069\u200e\u200f]/g, "");
};
const ok = (n, c, x = "") => {
  console.log(c ? "ok  " : "FAIL", n, x);
  if (!c) bad++;
};
const press = async (want, r = doc.body) => {
  const all = [...r.querySelectorAll("button,[role],[tabindex]")].filter(shown);
  const hit =
    all
      .filter(
        (e) =>
          (e.getAttribute("aria-label") ?? "") === want ||
          e.textContent.replace(/[\u2066-\u2069\u200e\u200f]/g, "") === want,
      )
      .at(-1) ??
    all
      .filter((e) =>
        ((e.getAttribute("aria-label") ?? "") + e.textContent)
          .replace(/[\u2066-\u2069\u200e\u200f]/g, "")
          .includes(want),
      )
      .at(-1);
  if (!hit) {
    console.log(
      "   nothing to press:",
      want,
      "| have:",
      all
        .map((e) => e.getAttribute("aria-label") ?? e.textContent)
        .slice(0, 30)
        .join(" / "),
    );
    bad++;
    return;
  }
  hit.dispatchEvent(new w.MouseEvent("click", { bubbles: true, cancelable: true }));
  await wait(60);
  w.__measure();
  await wait(420);
};
const type = async (el, v) => {
  const P = el.tagName === "TEXTAREA" ? w.HTMLTextAreaElement : w.HTMLInputElement;
  Object.getOwnPropertyDescriptor(P.prototype, "value").set.call(el, v);
  el.dispatchEvent(new w.Event("input", { bubbles: true }));
  await wait(300);
};
/** Every list that scrolls up and down, and whether it keeps the scroll to itself. */
const lists = () =>
  [...top().querySelectorAll("*")]
    .map((e) => w.getComputedStyle(e))
    .filter((c) => c.overflowY === "auto" || c.overflowY === "scroll");
const keeps = (name) =>
  ok(
    `${name}: the page behind stays still`,
    lists().length > 0 &&
      lists().every((c) => c.getPropertyValue("overscroll-behavior-y") === "contain"),
    lists().length,
  );
ok("home", /Owed to you\|2,500\|You owe\|2,750/.test(text()));
await press("People");
ok("people", /All \(5\)/.test(text()) && /Mona Adel/.test(text()), text().slice(0, 330));
keeps("People");
await press("You owe (2)");
ok("chip filters", /Sara Ali/.test(text()) && !/Karim/.test(text()));
await press("All (5)");
await press("Ahmed Mahmoud, Friend");
ok(
  "person page",
  /Owed to you\|2,000\|You owe\|500/.test(text()) && /Transactions/.test(text()),
  text().slice(0, 330),
);
await press("Back");
await wait(300);
ok("back to people", /All \(5\)/.test(text()));
await press("Transactions");
ok("transactions", /Omar Tarek/.test(text()), text().slice(0, 300));
keeps("Transactions");
await press("Occasions");
ok("occasions", /Nada's engagement/.test(text()), text().slice(0, 300));
keeps("Occasions");
await press("Karim's wedding");
ok(
  "occasion page",
  /Karim's wedding/.test(text()) && /3,000|1,000/.test(text()),
  text().slice(0, 300),
);
await press("Back");
await wait(300);
await press("Settings");
ok("settings", /Appearance/.test(text()), text().slice(0, 300));
keeps("Settings");
await press("Light");
ok("light", doc.documentElement.dataset.scheme === "light");
await press("Dark");
ok("dark", doc.documentElement.dataset.scheme === "dark");
await press("العربية");
ok(
  "arabic",
  doc.documentElement.dir === "rtl" && /الإعدادات/.test(text()),
  text().slice(0, 120),
);
const names = async (home, people) => {
  await press(home);
  const first = text();
  await press(people);
  return first + "|" + text();
};
const arabic = await names("الرئيسية", "الأشخاص");
ok(
  "arabic names",
  /بهاء/.test(arabic) && /سبوع يوسف/.test(arabic) && /منى عادل\|خالة/.test(arabic),
  arabic.slice(0, 160),
);
ok("no english names left", !/Bahaa|Ahmed|Karim|Sara|Friend|Aunt/.test(arabic));
await press("الإعدادات");
await press("English");
ok("english", doc.documentElement.dir === "ltr");
const english = await names("Home", "People");
ok(
  "english names back",
  /Welcome, \|?Bahaa/.test(english) &&
    /Mona Adel\|Aunt/.test(english) &&
    !/بهاء|منى/.test(english),
  english.slice(0, 60),
);
await press("Home");
await press("Add");
console.log("   add sheet", text(doc.body).slice(-160));
await press("Transaction");
await wait(500);
ok("add form", /Amount/.test(text()), text().slice(0, 300));
const inp = top().querySelector("input");
keeps("Add form");
await type(inp, "700");
await press("Person, ", top());
console.log("   person sheet", text(doc.body).slice(-120));
await press("Sara Ali, Colleague");
console.log("   form now", text().slice(0, 200));
await press("Save", top());
await wait(700);
ok("saved: Sara now 2,700", /You owe\|3,450/.test(text()), text().slice(0, 260));
await press("People");
ok("people updated", /Sara Ali\|Colleague\|2,700/.test(text()), text().slice(60, 330));
await press("Sara Ali, Colleague");
ok("person updated", /2,700/.test(text()) && /700/.test(text()), text().slice(0, 300));
await press("Back");
await wait(300);
await press("Home");
await press("See all");
ok("see all", /All \(8\)/.test(text()), text().slice(0, 200));
await press("Home");
await press("Account");
ok("account", /Bahaa/.test(text()), text().slice(0, 400));
await press("Google", top());
ok("google says demo", /not in this demo/.test(doc.getElementById("note").textContent));
await press("Back");
await wait(300);
await press("Settings");
for (const r of ["About Nuqta", "Privacy policy", "Support and help"]) {
  await press(r);
  console.log("   ", r, "->", text().slice(0, 90));
  await press(r === "Support and help" ? "Close" : "Back", top());
  await wait(300);
}
for (const r of ["Import from a sheet", "Export to a sheet"]) {
  await wait(2700);
  ok(
    "quiet before " + r,
    !/not in this demo/.test(doc.getElementById("note").textContent),
  );
  await press(r);
  await wait(300);
  ok(r + " says demo", /not in this demo/.test(doc.getElementById("note").textContent));
}
await press("About Nuqta");
await wait(2700);
await press("Share Nuqta");
ok("share says demo", /not in this demo/.test(doc.getElementById("note").textContent));
await press("Contact", top());
ok("contact opens support", /Help and support/.test(text()));
await press("Close", top());
await wait(300);
await press("Back", top());
const ids = [...doc.querySelectorAll("svg [id]")].map((e) => e.id);
ok("no two drawings share an id", new Set(ids).size === ids.length, ids.length);
const refs = [...doc.querySelectorAll("svg *")]
  .flatMap((e) => [...e.attributes])
  .flatMap((a) => a.value.match(/url\(#([^)]+)\)/)?.[1] ?? []);
ok(
  "every drawing finds its colours",
  refs.length > 0 && refs.every((r) => doc.getElementById(r)),
  refs.length,
);
console.log(errs.length ? [...new Set(errs)].slice(0, 8).join("\n--\n") : "no errors");
console.log(bad ? bad + " failed" : "all passed");
process.exit(bad || errs.length ? 1 : 0);
