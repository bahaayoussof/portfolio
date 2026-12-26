// Made-up people and gifts. Dates count back from today, so the list never looks old.
const day = (back: number) => {
  const d = new Date();
  d.setDate(d.getDate() - back);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
let n = 0;
// The names follow the language: the one the page opens the demo in (#ar), then the app's own.
const ar = document.documentElement.lang === "ar";
const pairs: [en: string, ar: string][] = [];
const t = (...pair: [en: string, ar: string]) => {
  pairs.push(pair);
  return pair[ar ? 1 : 0];
};
/** A made-up word in the other language. Anything the visitor typed stays as it is. */
export const inLanguage = (word: unknown, lang: string) => {
  const pair = pairs.find((p) => p.includes(word as string));
  return pair ? pair[lang === "ar" ? 1 : 0] : word;
};
export const OWNER = t("Bahaa", "بهاء");
const row = <X extends object>(id: string, x: X) => {
  const at = new Date(Date.now() - 9e9 + n++ * 6e4).toISOString();
  return { id, archived_at: null, created_at: at, updated_at: at, notes: null, ...x };
};
export const seed = () => ({
  person: [
    row("p1", {
      name: t("Ahmed Mahmoud", "أحمد محمود"),
      phone: null,
      relationship: t("Friend", "صاحب"),
    }),
    row("p2", {
      name: t("Karim Hassan", "كريم حسن"),
      phone: null,
      relationship: t("Cousin", "ابن عم"),
    }),
    row("p3", {
      name: t("Sara Ali", "سارة علي"),
      phone: null,
      relationship: t("Colleague", "زميلة"),
    }),
    row("p4", {
      name: t("Omar Tarek", "عمر طارق"),
      phone: null,
      relationship: t("Neighbour", "جار"),
    }),
    row("p5", {
      name: t("Mona Adel", "منى عادل"),
      phone: null,
      relationship: t("Aunt", "خالة"),
    }),
  ],
  occasion: [
    row("o1", {
      title: t("Karim's wedding", "فرح كريم"),
      type: "wedding",
      occasion_date: day(16),
    }),
    row("o2", {
      title: t("Yousef's newborn", "سبوع يوسف"),
      type: "newborn",
      occasion_date: day(34),
    }),
    row("o3", {
      title: t("Nada's engagement", "خطوبة ندى"),
      type: "engagement",
      occasion_date: day(69),
    }),
  ],
  transaction: [
    row("t7", {
      person_id: "p5",
      occasion_id: "o3",
      direction: "PAID",
      amount_minor: 60000,
      transaction_date: day(69),
      note: null,
    }),
    row("t6", {
      person_id: "p5",
      occasion_id: "o2",
      direction: "RECEIVED",
      amount_minor: 60000,
      transaction_date: day(34),
      note: null,
    }),
    row("t5", {
      person_id: "p4",
      occasion_id: "o3",
      direction: "RECEIVED",
      amount_minor: 75000,
      transaction_date: day(25),
      note: null,
    }),
    row("t4", {
      person_id: "p3",
      occasion_id: "o2",
      direction: "RECEIVED",
      amount_minor: 200000,
      transaction_date: day(16),
      note: null,
    }),
    row("t3", {
      person_id: "p1",
      occasion_id: "o1",
      direction: "PAID",
      amount_minor: 200000,
      transaction_date: day(16),
      note: null,
    }),
    row("t2", {
      person_id: "p2",
      occasion_id: "o1",
      direction: "PAID",
      amount_minor: 100000,
      transaction_date: day(15),
      note: null,
    }),
    row("t1", {
      person_id: "p1",
      occasion_id: null,
      direction: "RECEIVED",
      amount_minor: 50000,
      transaction_date: day(11),
      note: null,
    }),
  ],
});
