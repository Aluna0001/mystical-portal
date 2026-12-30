// The date in Denmark as YYYY-MM-DD, whatever time zone the server runs in.
export function today() {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Copenhagen" });
}
