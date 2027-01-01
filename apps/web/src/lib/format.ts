const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long" });
const number = new Intl.NumberFormat("en-LK");

export const formatDay = (iso: string) => day.format(new Date(iso));

export const formatSalary = (monthly: number) => `LKR ${number.format(monthly)} a month`;

/** Reads a typed amount such as "280,000". Empty is null, and anything else that is not a number is NaN. */
export const readAmount = (typed: string) => {
  const digits = typed.replace(/[\s,]/g, "");
  return digits === "" ? null : /^\d+$/.test(digits) ? Number(digits) : NaN;
};

export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? "";

/** "React, Node.js and CSS" */
export const formatList = (items: string[]) =>
  new Intl.ListFormat("en-GB", { type: "conjunction" }).format(items);

const time = new Intl.DateTimeFormat("en-GB", { hour: "numeric", minute: "2-digit", hour12: true });
export const formatTime = (iso: string) => time.format(new Date(iso));

const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" });
/** With the year, for days that may be far away. */
export const formatDate = (iso: string) => date.format(new Date(iso));
