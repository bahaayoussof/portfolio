// Made-up people and gifts. Dates count back from today, so the list never looks old.
const day = (back: number) => {
  const d = new Date();
  d.setDate(d.getDate() - back);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
let n = 0;
const row = <X extends object>(id: string, x: X) => {
  const at = new Date(Date.now() - 9e9 + n++ * 6e4).toISOString();
  return { id, archived_at: null, created_at: at, updated_at: at, notes: null, ...x };
};
export const seed = () => ({
  person: [
    row("p1", { name: "Ahmed Mahmoud", phone: null, relationship: "Friend" }),
    row("p2", { name: "Karim Hassan", phone: null, relationship: "Cousin" }),
    row("p3", { name: "Sara Ali", phone: null, relationship: "Colleague" }),
    row("p4", { name: "Omar Tarek", phone: null, relationship: "Neighbour" }),
    row("p5", { name: "Mona Adel", phone: null, relationship: "Aunt" }),
  ],
  occasion: [
    row("o1", { title: "Karim's wedding", type: "wedding", occasion_date: day(16) }),
    row("o2", { title: "Yousef's newborn", type: "newborn", occasion_date: day(34) }),
    row("o3", { title: "Nada's engagement", type: "engagement", occasion_date: day(69) }),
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
