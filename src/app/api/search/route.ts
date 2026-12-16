import { getSettings } from "@/lib/data";
import { buildSearchIndex } from "@/lib/search-index";

/**
 * Search index for the command palette plus the phone number for "nothing found".
 * Reads only cached data (`use cache` in the data layer), so it is prerendered.
 * Placeholder products never get in: getProducts() returns the public catalogue only.
 */
export async function GET() {
  const [entries, settings] = await Promise.all([buildSearchIndex(), getSettings()]);
  return Response.json({ entries, phone: settings.phone, phoneHref: settings.phoneHref });
}
