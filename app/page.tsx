import { fetchStandings } from "@/lib/scrape/standings";
import { fetchSchedule } from "@/lib/scrape/schedule";
import { computeStrengthOfSchedule } from "@/lib/sos";
import { computeColleyRatings } from "@/lib/colley";
import { MY_TEAM_ID } from "@/lib/scrape/constants";
import TeamHero from "@/components/TeamHero";
import TeamGameStrip from "@/components/TeamGameStrip";
import StandingsTable from "@/components/StandingsTable";
import AdvancedStatsPanel from "@/components/AdvancedStatsPanel";
import RefreshButton from "@/components/RefreshButton";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [teams, games] = await Promise.all([fetchStandings(), fetchSchedule()]);
  const sos = computeStrengthOfSchedule(teams, games);
  const colley = computeColleyRatings(teams, games);
  const now = new Date();

  const myTeam = teams.find((t) => t.id === MY_TEAM_ID);

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
            Underdog Sports Leagues Portland
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
            Summer Softcore Kickball at Irving Tuesdays
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Updated{" "}
            {now.toLocaleString("en-US", {
              month: "short",
              day: "numeric",
              hour: "numeric",
              minute: "2-digit",
            })}
          </p>
        </div>
        <RefreshButton />
      </header>

      {myTeam && <TeamHero team={myTeam} games={games} colley={colley} />}

      <TeamGameStrip teamId={MY_TEAM_ID} teams={teams} games={games} colley={colley} />

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold text-[var(--accent)]">Standings</h2>
        <StandingsTable teams={teams} games={games} colley={colley} />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold text-[var(--accent)]">Advanced Stats</h2>
        <AdvancedStatsPanel teams={teams} sos={sos} colley={colley} />
      </section>

      <footer className="mt-4 border-t border-[var(--line)] pt-4 text-xs text-[var(--muted)]">
        Data sourced live from{" "}
        <a
          href="https://www.underdogportland.com/league/99964/standings"
          className="underline hover:text-[var(--accent)]"
          target="_blank"
          rel="noopener noreferrer"
        >
          underdogportland.com
        </a>
        .
      </footer>
    </main>
  );
}
