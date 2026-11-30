import type { SchoolInfo, Teacher } from "./board";

export type PaySlip = {
  stavka: number;
  lessonPay: number;
  homeroomPay: number;
  total: number;
};

export function paySlip(
  teacher: Pick<Teacher, "weeklyHours" | "homeroomClass">,
  school: Pick<SchoolInfo, "baseSomoni" | "rateHours" | "homeroomPercent">,
): PaySlip {
  const rate = school.rateHours > 0 ? school.rateHours : 18;
  const stavka = teacher.weeklyHours / rate;
  const lessonPay = Math.round(school.baseSomoni * stavka);
  const homeroomPay = teacher.homeroomClass
    ? Math.round((school.baseSomoni * school.homeroomPercent) / 100)
    : 0;
  return { stavka, lessonPay, homeroomPay, total: lessonPay + homeroomPay };
}

export function formatSomoni(value: number): string {
  const rounded = Math.round(value);
  const body = Math.abs(rounded)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `${rounded < 0 ? "−" : ""}${body} сомонӣ`;
}

export function formatStavka(value: number): string {
  const text = value.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
  return text.replace(".", ",");
}
