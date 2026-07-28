import { fetchStandings } from "@/lib/scrape/standings";
import { fetchSchedule } from "@/lib/scrape/schedule";
import { computeStrengthOfSchedule } from "@/lib/sos";

export async function GET() {
  const [teams, games] = await Promise.all([fetchStandings(), fetchSchedule()]);
  const sos = computeStrengthOfSchedule(teams, games);
  return Response.json(sos);
}
