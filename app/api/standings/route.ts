import { fetchStandings } from "@/lib/scrape/standings";

export async function GET() {
  const teams = await fetchStandings();
  return Response.json(teams);
}
