import type { Game, Team } from "@/lib/types";
import { formatGameDate, opponentId } from "@/lib/schedule-helpers";

function resultBadgeClass(scoreOne: number, scoreTwo: number): string {
  if (scoreOne === scoreTwo) return "bg-[var(--muted)]";
  return scoreOne > scoreTwo ? "bg-[var(--positive)]" : "bg-[var(--negative)]";
}

export default function TeamSchedule({
  teamId,
  teams,
  games,
}: {
  teamId: string;
  teams: Team[];
  games: Game[];
}) {
  const teamById = new Map(teams.map((t) => [t.id, t]));

  const teamGames = games
    .filter((g) => g.teamOneId === teamId || g.teamTwoId === teamId)
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));

  return (
    <div className="overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--surface)]">
      <ul>
        {teamGames.map((game, i) => {
          const isTeamOne = game.teamOneId === teamId;
          const own = isTeamOne ? game.scoreOne : game.scoreTwo;
          const opp = isTeamOne ? game.scoreTwo : game.scoreOne;
          const opponent = teamById.get(opponentId(teamId, game));

          return (
            <li
              key={`${game.date}-${game.time}-${i}`}
              className={`flex items-center gap-3 px-4 py-2.5 ${
                i > 0 ? "border-t border-[var(--line)]" : ""
              } odd:bg-transparent even:bg-[var(--surface-muted)]/40`}
            >
              {game.completed && own !== null && opp !== null ? (
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white ${resultBadgeClass(
                    own,
                    opp,
                  )}`}
                >
                  {own === opp ? "T" : own > opp ? "W" : "L"}
                </span>
              ) : (
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[10px] font-bold text-[var(--accent)]">
                  →
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">
                  vs {opponent?.name ?? "TBD"}
                  {game.completed && own !== null && opp !== null && (
                    <span className="ml-1.5 tabular-nums text-[var(--muted)]">
                      {own}–{opp}
                    </span>
                  )}
                </p>
                <p className="text-xs text-[var(--muted)]">
                  {formatGameDate(game.date, game.time)} – {game.field}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
