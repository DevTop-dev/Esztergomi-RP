import { getDiscord } from "@/lib/discord";
export const dynamic = "force-dynamic";
export async function GET() {
  return Response.json(await getDiscord(), { headers: { "Cache-Control": "public, s-maxage=60" } });
}
