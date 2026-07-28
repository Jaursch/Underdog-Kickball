import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchStandings } from "@/lib/scrape/standings";
import { fetchSchedule } from "@/lib/scrape/schedule";
import { fetchTeamPhoto } from "@/lib/scrape/team";
import { computeColleyRatings } from "@/lib/colley";
import { getRankHistory } from "@/lib/rank-history";
import TeamHero from "@/components/TeamHero";
import TeamGameStrip from "@/components/TeamGameStrip";
import TeamSchedule from "@/components/TeamSchedule";
import RankTrendChart from "@/components/RankTrendChart";

export default async function TeamPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [teams, games] = await Promise.all([fetchStandings(), fetchSchedule()]);
  const team = teams.find((t) => t.id === id);
  if (!team) notFound();

  const colley = computeColleyRatings(teams, games);
  const photoUrl = await fetchTeamPhoto(team.id, team.slug);
  const rankHistory = getRankHistory(team.id, teams, games);

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6">
      <Link href="/" className="text-sm text-[var(--muted)] transition hover:text-[var(--accent)]">
        ← Back to dashboard
      </Link>

      <TeamHero team={team} games={games} colley={colley} label="Team" photoUrl={photoUrl} />

      <TeamGameStrip teamId={team.id} teams={teams} games={games} colley={colley} />

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold text-[var(--accent)]">Ranking Trend</h2>
        <div className="rounded-lg border border-[var(--line)] bg-[var(--surface)] p-4">
          <RankTrendChart history={rankHistory} teamCount={teams.length} />
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold text-[var(--accent)]">Schedule</h2>
        <TeamSchedule teamId={team.id} teams={teams} games={games} />
      </section>
    </main>
  );
}
