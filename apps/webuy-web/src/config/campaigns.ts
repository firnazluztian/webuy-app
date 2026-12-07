export interface Campaign {
  id: string;
  name: string;
  /** ISO-8601 with offset, e.g. "2026-11-27T00:00:00+07:00". */
  startsAt: string;
  endsAt: string;
}

/**
 * Time-boxed storefront campaigns (Black Friday, flash sales, …).
 * The assistant is told which are live and how long remain, so it can nudge
 * shoppers without guessing. Add an entry here when a campaign is scheduled.
 */
export const CAMPAIGNS: Campaign[] = [];
