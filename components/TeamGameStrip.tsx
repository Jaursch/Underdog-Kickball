import type { Game, Team } from "@/lib/types";
import { formatGameDate, getLastResult, getNextGame, opponentId } from "@/lib/schedule-helpers";

export default function TeamGameStrip({
  teamId,
  teams,
  games,
}: {
  teamId: string;
  teams: Team[];
  games: Game[];
}) {
  const teamById = new Map(teams.map((t) => [t.id, t]));
  const lastResult = getLastResult(teamId, games);
  const nextGame = getNextGame(teamId, games);

  if (!lastResult && !nextGame) return null;

  return (
    <section className="flex flex-wrap gap-3">
      {lastResult && (
        <div className="flex flex-1 items-center gap-3 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-4 py-3">
          <span
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${
              lastResult.result === "W"
                ? "bg-[var(--positive)]"
                : lastResult.result === "L"
                  ? "bg-[var(--negative)]"
                  : "bg-[var(--muted)]"
            }`}
          >
            {lastResult.result}
          </span>
          <div className="min-w-0">
            <p className="text-[9px] uppercase tracking-wide text-[var(--muted)] opacity-70">
              {lastResult.game.field}
            </p>
            <p className="text-xs uppercase tracking-wide text-[var(--muted)]">Last game</p>
            <p className="truncate text-sm font-medium">
              {lastResult.game.scoreOne}–{lastResult.game.scoreTwo} vs{" "}
              {teamById.get(opponentId(teamId, lastResult.game))?.name ?? "Unknown"}
            </p>
          </div>
        </div>
      )}
      {nextGame && (
        <div className="flex flex-1 items-center gap-3 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-4 py-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-xs font-bold text-[var(--accent)]">
            →
          </span>
          <div className="min-w-0">
            <p className="text-[9px] uppercase tracking-wide text-[var(--muted)] opacity-70">
              {nextGame.field}
            </p>
            <p className="text-xs uppercase tracking-wide text-[var(--muted)]">Next game</p>
            <p className="truncate text-sm font-medium">
              vs {teamById.get(opponentId(teamId, nextGame))?.name ?? "TBD"} ·{" "}
              {formatGameDate(nextGame.date, nextGame.time)}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
