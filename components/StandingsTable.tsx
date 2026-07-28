"use client";

import { Fragment, useMemo, useState } from "react";
import type { Team } from "@/lib/types";
import { MY_TEAM_ID } from "@/lib/scrape/constants";

type SortKey = "rank" | "wins" | "losses" | "rankingPoints" | "pointsAllowed";

const columns: { key: SortKey; label: string; align?: "right" }[] = [
  { key: "rank", label: "#" },
  { key: "wins", label: "W", align: "right" },
  { key: "losses", label: "L", align: "right" },
  { key: "rankingPoints", label: "Pts", align: "right" },
  { key: "pointsAllowed", label: "Pts Allowed", align: "right" },
];

function rankBadgeClass(rank: number): string {
  if (rank === 1) return "text-[var(--rank-gold)]";
  if (rank === 2) return "text-[var(--rank-silver)]";
  if (rank === 3) return "text-[var(--rank-bronze)]";
  return "text-[var(--muted)]";
}

export default function StandingsTable({ teams }: { teams: Team[] }) {
  const [sortKey, setSortKey] = useState<SortKey>("rank");
  const [asc, setAsc] = useState(true);

  const sorted = useMemo(() => {
    const copy = [...teams];
    copy.sort((a, b) => {
      const diff = a[sortKey] - b[sortKey];
      return asc ? diff : -diff;
    });
    return copy;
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
    <div className="overflow-x-auto rounded-lg border border-[var(--line)] bg-[var(--surface)]">
      <table className="w-full min-w-[480px] border-collapse text-sm">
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
          </tr>
        </thead>
        <tbody>
          {sorted.map((team) => {
            const isMine = team.id === MY_TEAM_ID;
            return (
              <tr
                key={team.id}
                className={`border-b border-[var(--line)] last:border-0 ${
                  isMine
                    ? "bg-[var(--highlight)]"
                    : "odd:bg-transparent even:bg-[var(--surface-muted)]/40"
                }`}
              >
                <td className={`tabular-nums px-3 py-1.5 font-semibold ${rankBadgeClass(team.rank)}`}>
                  {team.rank}
                </td>
                <td className="px-3 py-1.5">
                  <span className={isMine ? "font-semibold text-[var(--accent)]" : ""}>
                    {team.name}
                  </span>
                  {isMine && (
                    <span className="ml-2 rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--accent)]">
                      You
                    </span>
                  )}
                </td>
                <td className="tabular-nums px-4 py-2.5 text-right">{team.wins}</td>
                <td className="tabular-nums px-4 py-2.5 text-right">{team.losses}</td>
                <td className="tabular-nums px-4 py-2.5 text-right font-medium">{team.rankingPoints}</td>
                <td className="tabular-nums px-4 py-2.5 text-right">{team.pointsAllowed}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
