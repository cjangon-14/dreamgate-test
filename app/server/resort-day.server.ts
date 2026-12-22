const manila = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila", year: "numeric", month: "2-digit", day: "2-digit" });

/** Today's date at the resort, whatever time zone the server runs in. */
export const resortToday = (): string => manila.format(new Date());
