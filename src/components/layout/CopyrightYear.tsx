import { cacheLife } from "next/cache";

/**
 * Current year for the footer. With Cache Components the time must be read
 * inside a cache scope; it refreshes daily, so the year rolls over on its own.
 */
export async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <time dateTime={String(new Date().getFullYear())}>{new Date().getFullYear()}</time>;
}
