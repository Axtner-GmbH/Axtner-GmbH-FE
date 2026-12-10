import { buildSearchIndex } from "@/lib/search-index";

/** Search index for the command palette. Reads only cached data (`use cache` in the data layer), so it is prerendered. */
export async function GET() {
  return Response.json(await buildSearchIndex());
}
