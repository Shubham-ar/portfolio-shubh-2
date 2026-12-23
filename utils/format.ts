// Sanity dates are plain "YYYY-MM-DD", which JS parses as UTC midnight. Format in
// UTC too, otherwise the date slips back a day for anyone west of Greenwich.
const monthYear = new Intl.DateTimeFormat("en-CA", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export const formatMonth = (date?: string) =>
  date ? monthYear.format(new Date(date)).replace(".", "") : "";

/** Drops bullet characters pasted into the CMS text; the list draws its own. */
export const stripBullet = (text: string) => text.replace(/^[•\s]+/, "").trim();

/** 6477030295 -> +1 (647) 703-0295 */
export const formatPhone = (phone: string) => {
  const match = phone.replace(/\D/g, "").match(/^1?(\d{3})(\d{3})(\d{4})$/);
  return match ? `+1 (${match[1]}) ${match[2]}-${match[3]}` : phone;
};

/** Some projects have a "NotAvailableYet" placeholder instead of a real link. */
export const realLink = (url?: string) =>
  url && !/notavailableyet/i.test(url) ? url : undefined;
