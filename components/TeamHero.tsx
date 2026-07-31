import Link from "next/link";
import type { ColleyRating, Game, Team } from "@/lib/types";
import { getPointsScored } from "@/lib/schedule-helpers";

export default function TeamHero({
  team,
  games,
  colley,
  label = "My Team",
  photoUrl,
}: {
  team: Team;
  games: Game[];
  colley: ColleyRating[];
  label?: string;
  photoUrl?: string | null;
}) {
  const colleyRank = colley.find((c) => c.teamId === team.id)?.divisionColleyRank;
  const pointsScored = getPointsScored(team.id, games);

  return (
    <section className="flex flex-col items-center gap-3 rounded-2xl border border-[var(--highlight-line)] bg-[var(--highlight)] px-6 py-6 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">{label}</p>
      <Link href={`/team/${team.id}`} className="group inline-block">
        <h2 className="text-3xl font-extrabold tracking-tight transition-colors group-hover:text-[var(--accent)] sm:text-4xl">
          {team.name}
        </h2>
        <div
          className="mx-auto mt-2 h-1 w-full origin-center scale-x-[0.4] rounded-full bg-[var(--accent)] transition-transform duration-300 ease-out group-hover:scale-x-[0.8]"
        />
      </Link>
      {photoUrl && (
        <div className="aspect-[4/3] w-1/2 max-w-md overflow-hidden rounded-xl border-2 border-[var(--accent)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photoUrl}
            alt={`${team.name} team photo`}
            className="h-full w-full scale-[1.2] object-cover"
          />
        </div>
      )}
      <div className="mt-1 flex flex-wrap justify-center gap-x-8 gap-y-3">
        <div>
          <p className="text-xl font-bold tabular-nums">
            {team.wins}-{team.losses}
            {team.draws > 0 ? `-${team.draws}` : ""}
          </p>
          <p className="text-[10px] uppercase tracking-wide text-[var(--muted)]">Record</p>
        </div>
        <div>
          <p className="text-xl font-bold tabular-nums">#{team.rank}</p>
          <p className="text-[10px] uppercase tracking-wide text-[var(--muted)]">
            {team.division ? `${team.division} Standings` : "Standings"}
          </p>
        </div>
        {colleyRank !== undefined && (
          <div>
            <p className="text-xl font-bold tabular-nums">#{colleyRank}</p>
            <p className="text-[10px] uppercase tracking-wide text-[var(--muted)]">Power Rank</p>
          </div>
        )}
        <div>
          <p className="text-xl font-bold tabular-nums">{pointsScored}</p>
          <p className="text-[10px] uppercase tracking-wide text-[var(--muted)]">Pts Scored</p>
        </div>
        <div>
          <p className="text-xl font-bold tabular-nums">{team.pointsAllowed}</p>
          <p className="text-[10px] uppercase tracking-wide text-[var(--muted)]">Pts Allowed</p>
        </div>
      </div>
    </section>
  );
}
