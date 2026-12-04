import { addDays, type Day } from "@/lib/design-system/format";

export type Status = "Paid" | "Pending" | "Overdue";
export type Invoice = { number: number; customer: string; email: string; initials: string; date: Day; status: Status; amount: number };

type Customer = Pick<Invoice, "customer" | "email" | "initials">;
const CUSTOMERS: Customer[] = [
  { customer: "Aarav Mehta", email: "aarav@uxwithmotion.com", initials: "AM" },
  { customer: "Lena Hoffmann", email: "lena@uxwithmotion.com", initials: "LH" },
  { customer: "Riya Sen", email: "riya@studiomint.in", initials: "RS" },
  { customer: "Noah Kimura", email: "noah@example.com", initials: "NK" },
  { customer: "Vera Torres", email: "vera@example.com", initials: "VT" },
  { customer: "Ben Grant", email: "ben@example.com", initials: "BG" },
  { customer: "Tara Malik", email: "tara@example.com", initials: "TM" },
];

const NEWEST = 2044;
const COUNT = 48;

/** The three rows drawn in Figma. They sit on page two, which is where the table opens. */
const DRAWN: Record<number, Pick<Invoice, "date" | "status" | "amount"> & { customer: number }> = {
  2041: { customer: 0, date: { year: 2026, month: 11, date: 3 }, status: "Paid", amount: 24500 },
  2040: { customer: 1, date: { year: 2026, month: 10, date: 28 }, status: "Pending", amount: 8200 },
  2039: { customer: 2, date: { year: 2026, month: 10, date: 21 }, status: "Overdue", amount: 61000 },
};

/** Sample rows derived from the index, so the server and the browser build the same list. */
export const INVOICES: readonly Invoice[] = Array.from({ length: COUNT }, (_, index) => {
  const number = NEWEST - index;
  const drawn = DRAWN[number];
  if (drawn) return { ...CUSTOMERS[drawn.customer], number, date: drawn.date, status: drawn.status, amount: drawn.amount };
  const date = index < 3
    ? { year: 2026, month: 11, date: 5 - Math.ceil(index / 2) }
    : addDays({ year: 2026, month: 10, date: 21 }, -(index - 5) * 4);
  const status: Status = index < 2 ? "Pending" : index % 11 === 7 ? "Overdue" : "Paid";
  return { ...CUSTOMERS[(index * 3 + 3) % CUSTOMERS.length], number, date, status, amount: 1800 + ((index * 7919) % 640) * 100 };
});
