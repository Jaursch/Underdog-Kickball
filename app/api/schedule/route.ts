import { fetchSchedule } from "@/lib/scrape/schedule";

export async function GET() {
  const games = await fetchSchedule();
  return Response.json(games);
}
