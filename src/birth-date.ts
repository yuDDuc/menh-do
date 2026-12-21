import { toSolar, toLunar } from "@nhatnguyet/am-lich";
import { today, vi, vn } from "./engine";
export const pad = (v: number) => String(v).padStart(2, "0");
export const hours = "Tý Sửu Dần Mão Thìn Tỵ Ngọ Mùi Thân Dậu Tuất Hợi".split(
  " ",
);
export function parts(date: string, lunar: boolean) {
  if (lunar) {
    const { year, month, day, leap } = toLunar(date, vi);
    return { year, month, day, leap };
  }
  const [year, month, day] = date.split("-").map(Number);
  return { year, month, day, leap: false };
}
export type Month = { year: number; month: number; leap: boolean };
export function iso(p: Month, day: number, lunar: boolean) {
  const { year, month, leap } = p;
  if (
    year < 1900 ||
    year > 2100 ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  )
    throw Error();
  const date = lunar
    ? toSolar({ year, month, day, leap }).date
    : year + "-" + pad(month) + "-" + pad(day);
  if (new Date(date).toISOString().slice(0, 10) !== date) throw Error();
  const check = parts(date, lunar);
  if (
    check.year !== year ||
    check.month !== month ||
    check.day !== day ||
    check.leap !== leap
  )
    throw Error();
  return date;
}
export function leapAvailable(m: Month) {
  try {
    iso({ ...m, leap: true }, 1, true);
    return true;
  } catch {
    return false;
  }
}
export function monthDays(m: Month, lunar: boolean) {
  if (!lunar) return new Date(Date.UTC(m.year, m.month, 0)).getUTCDate();
  try {
    iso(m, 30, true);
    return 30;
  } catch {
    return 29;
  }
}
export function move(date: string, n: number) {
  return new Date(Date.parse(date) + 86400000 * n).toISOString().slice(0, 10);
}
export function display(date: string, lunar: boolean) {
  if (!date) return "";
  if (!lunar) return vn(date);
  const p = parts(date, true);
  return pad(p.day) + "/" + pad(p.month) + "/" + p.year;
}
export function readBirth(raw: string, lunar: boolean, leap: boolean) {
  const s = raw.trim();
  const match =
    s.match(
      /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})(?:\s+(\d{1,2}):?(\d{2}))?$/,
    ) || s.match(/^(\d{2})(\d{2})(\d{4})(?:\s*(\d{2}):?(\d{2}))?$/);
  if (!match) return null;
  const [, d, m, y, h, t] = match;
  const view = { year: +y, month: +m, leap: lunar && leap };
  try {
    const date = iso(view, +d, lunar);
    if (date < "1901-01-01" || date > today()) return null;
    const time = h !== undefined && +h < 24 && +t < 60 ? pad(+h) + ":" + t : "";
    return { date, time, view };
  } catch {
    return null;
  }
}
