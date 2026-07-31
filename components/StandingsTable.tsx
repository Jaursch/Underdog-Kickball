"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import type { ColleyRating, Game, Team } from "@/lib/types";
import { MY_TEAM_ID } from "@/lib/scrape/constants";
import { getRecentForm, type GameResult } from "@/lib/schedule-helpers";

type SortKey = "rank" | "wins" | "losses" | "draws" | "pointsAllowed";

const columns: { key: SortKey; label: string; align?: "right" }[] = [
  { key: "rank", label: "#" },
  { key: "wins", label: "W", align: "right" },
  { key: "losses", label: "L", align: "right" },
  { key: "draws", label: "T", align: "right" },
  { key: "pointsAllowed", label: "Pts Allowed", align: "right" },
];

function rankBadgeClass(rank: number): string {
  if (rank === 1) return "text-[var(--rank-gold)]";
  if (rank === 2) return "text-[var(--rank-silver)]";
  if (rank === 3) return "text-[var(--rank-bronze)]";
  return "text-[var(--muted)]";
}

function deltaClass(delta: number): string {
  if (delta > 0) return "text-[var(--positive)]";
  if (delta < 0) return "text-[var(--negative)]";
  return "text-[var(--muted)]";
}

function deltaLabel(delta: number): string | null {
  if (delta === 0) return null;
  return delta > 0 ? `▲${delta}` : `▼${Math.abs(delta)}`;
}

function formResultClass(result: GameResult): string {
  if (result === "W") return "bg-[var(--positive)]";
  if (result === "L") return "bg-[var(--negative)]";
  return "bg-[var(--muted)]";
}

export default function StandingsTable({
  teams,
  games,
  colley,
}: {
  teams: Team[];
  games: Game[];
  colley: ColleyRating[];
}) {
  const router = useRouter();
  const [sortKey, setSortKey] = useState<SortKey>("rank");
  const [asc, setAsc] = useState(true);

  const containerRef = useRef<HTMLDivElement>(null);
  const [rowsVisible, setRowsVisible] = useState(false);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRowsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const colleyRankById = useMemo(
    () => new Map(colley.map((c) => [c.teamId, c.divisionColleyRank])),
    [colley],
  );

  const formById = useMemo(
    () => new Map(teams.map((t) => [t.id, getRecentForm(t.id, games, 3)])),
    [teams, games],
  );

  const groups = useMemo(() => {
    const byDivision = new Map<string | undefined, Team[]>();
    for (const team of teams) {
      const key = team.division;
      const list = byDivision.get(key);
      if (list) list.push(team);
      else byDivision.set(key, [team]);
    }
    return [...byDivision.entries()]
      .sort(([a], [b]) => (a ?? "").localeCompare(b ?? ""))
      .map(([division, groupTeams]) => {
        const sorted = [...groupTeams];
        sorted.sort((a, b) => {
          const diff = a[sortKey] - b[sortKey];
          return asc ? diff : -diff;
        });
        return { division, teams: sorted };
      });
  }, [teams, sortKey, asc]);

  function handleSort(key: SortKey) {
    if (key === sortKey) {
      setAsc(!asc);
    } else {
      setSortKey(key);
      setAsc(key === "rank" || key === "losses" || key === "pointsAllowed");
    }
  }

  return (
    <div ref={containerRef} className="flex flex-col gap-6">
      {groups.map((group) => (
        <div
          key={group.division ?? "all"}
          className="overflow-x-auto rounded-lg border border-[var(--line)] bg-[var(--surface)]"
        >
          {group.division && (
            <h3 className="border-b border-[var(--line)] bg-[var(--surface-muted)] px-3 py-2 text-sm font-semibold">
              {group.division}
            </h3>
          )}
          <table className="w-full min-w-[560px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-[var(--line)] bg-[var(--surface-muted)] text-left text-xs uppercase tracking-wide text-[var(--muted)]">
                {columns.map((col, i) => (
                  <Fragment key={col.key}>
                    <th
                      onClick={() => handleSort(col.key)}
                      className={`cursor-pointer select-none font-medium hover:text-[var(--accent)] ${
                        i === 0 ? "px-3 py-1.5" : "px-4 py-2.5"
                      } ${col.align === "right" ? "text-right" : "text-left"}`}
                    >
                      {col.label}
                      {sortKey === col.key && <span className="ml-1">{asc ? "▲" : "▼"}</span>}
                    </th>
                    {i === 0 && <th className="px-3 py-1.5 text-left font-medium">Team</th>}
                  </Fragment>
                ))}
                <th
                  className="px-4 py-2.5 text-right font-medium"
                  title="Last 3 completed games, oldest to newest"
                >
                  Form
                </th>
              </tr>
            </thead>
            <tbody>
              {group.teams.map((team, i) => {
                const isMine = team.id === MY_TEAM_ID;
                const colleyRank = colleyRankById.get(team.id);
                const delta = colleyRank !== undefined ? team.rank - colleyRank : 0;
                const label = deltaLabel(delta);
                const form = formById.get(team.id) ?? [];
                return (
                  <tr
                    key={team.id}
                    onClick={() => router.push(`/team/${team.id}`)}
                    style={{ transitionDelay: `${i * 35}ms` }}
                    className={`origin-top cursor-pointer border-b border-[var(--line)] transition-all duration-300 ease-out last:border-0 ${
                      rowsVisible ? "scale-y-100 opacity-100" : "scale-y-95 opacity-0"
                    } ${
                      isMine
                        ? "bg-[var(--highlight)] hover:bg-[var(--highlight)]/70"
                        : "odd:bg-transparent even:bg-[var(--surface-muted)]/40 hover:bg-[var(--accent-soft)]/40"
                    }`}
                  >
                    <td className={`tabular-nums px-3 py-1.5 font-semibold ${rankBadgeClass(team.rank)}`}>
                      {team.rank}
                      {label && (
                        <span
                          className={`ml-1 align-bottom text-[10px] font-semibold ${deltaClass(delta)}`}
                          title={`Colley "true" rank within ${group.division ?? "the league"} is #${colleyRank} (${
                            delta > 0 ? "higher" : "lower"
                          } than standings)`}
                        >
                          {label}
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-1.5">
                      <Link
                        href={`/team/${team.id}`}
                        className={`hover:underline ${isMine ? "font-semibold text-[var(--accent)]" : "hover:text-[var(--accent)]"}`}
                      >
                        {team.name}
                      </Link>
                      {isMine && (
                        <span className="ml-2 rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--accent)]">
                          Me
                        </span>
                      )}
                    </td>
                    <td className="tabular-nums px-4 py-2.5 text-right">{team.wins}</td>
                    <td className="tabular-nums px-4 py-2.5 text-right">{team.losses}</td>
                    <td className="tabular-nums px-4 py-2.5 text-right">{team.draws}</td>
                    <td className="tabular-nums px-4 py-2.5 text-right">{team.pointsAllowed}</td>
                    <td className="px-4 py-2.5">
                      <div className="flex justify-end gap-1">
                        {form.length === 0 && <span className="text-[var(--muted)]">—</span>}
                        {form.map((result, i) => (
                          <span
                            key={i}
                            title={result === "W" ? "Win" : result === "L" ? "Loss" : "Tie"}
                            className={`h-2.5 w-2.5 rounded-full ${formResultClass(result)}`}
                          />
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ))}
      <ul className="list-disc space-y-1 px-4 pl-8 text-xs text-[var(--muted)]">
        <li>
          The small ▲/▼ next to # is the Colley "power rank," a schedule-adjusted true ranking computed
          from all games league-wide but compared within each team's own division (▲ = ranked higher by
          power rank than by division standings).
        </li>
        <li>Form shows the result of each team's last 3 completed games, oldest to newest.</li>
      </ul>
    </div>
  );
}
