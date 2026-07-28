"use client";

import { useMemo, useState } from "react";
import type { Team, TeamSos } from "@/lib/types";
import { MY_TEAM_ID } from "@/lib/scrape/constants";

type Row = TeamSos & { name: string; rank: number };
type SortKey = "rank" | "avgOpponentRank" | "opponentWinPct" | "avgPtsAllowed" | "avgPtsAllowedVsTop6";

const columns: { key: SortKey; label: string; hint: string }[] = [
  { key: "rank", label: "#", hint: "Current standings rank" },
  { key: "avgOpponentRank", label: "Avg Opp Rank", hint: "Average standings rank of opponents played" },
  { key: "opponentWinPct", label: "Opp Win %", hint: "Average win % of opponents played" },
  { key: "avgPtsAllowed", label: "Pts Allowed/G", hint: "Average points allowed per game" },
  { key: "avgPtsAllowedVsTop6", label: "Pts Allowed vs Top 6", hint: "Average points allowed in games against current top-6 teams" },
];

function fmt(value: number | null, opts: { pct?: boolean; digits?: number } = {}): string {
  if (value === null) return "—";
  if (opts.pct) return `${(value * 100).toFixed(0)}%`;
  return value.toFixed(opts.digits ?? 1);
}

export default function SosPanel({ teams, sos }: { teams: Team[]; sos: TeamSos[] }) {
  const [sortKey, setSortKey] = useState<SortKey>("avgOpponentRank");
  const [asc, setAsc] = useState(true);

  const rows: Row[] = useMemo(() => {
    const teamById = new Map(teams.map((t) => [t.id, t]));
    return sos.map((s) => {
      const team = teamById.get(s.teamId)!;
      return { ...s, name: team.name, rank: team.rank };
    });
  }, [teams, sos]);

  const sorted = useMemo(() => {
    const copy = [...rows];
    copy.sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (av === null && bv === null) return 0;
      if (av === null) return 1;
      if (bv === null) return -1;
      const diff = av - bv;
      return asc ? diff : -diff;
    });
    return copy;
  }, [rows, sortKey, asc]);

  function handleSort(key: SortKey) {
    if (key === sortKey) {
      setAsc(!asc);
    } else {
      setSortKey(key);
      setAsc(key === "rank");
    }
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-[var(--line)] bg-[var(--surface)]">
      <table className="w-full min-w-[640px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-[var(--line)] bg-[var(--surface-muted)] text-left text-xs uppercase tracking-wide text-[var(--muted)]">
            <th
              title={columns[0].hint}
              onClick={() => handleSort(columns[0].key)}
              className="cursor-pointer select-none px-3 py-1.5 text-right font-medium hover:text-[var(--accent)]"
            >
              {columns[0].label}
              {sortKey === columns[0].key && <span className="ml-1">{asc ? "▲" : "▼"}</span>}
            </th>
            <th className="px-3 py-1.5 font-medium">Team</th>
            {columns.slice(1).map((col) => (
              <th
                key={col.key}
                title={col.hint}
                onClick={() => handleSort(col.key)}
                className="cursor-pointer select-none px-4 py-2.5 text-right font-medium hover:text-[var(--accent)]"
              >
                {col.label}
                {sortKey === col.key && <span className="ml-1">{asc ? "▲" : "▼"}</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row) => {
            const isMine = row.teamId === MY_TEAM_ID;
            return (
              <tr
                key={row.teamId}
                className={`border-b border-[var(--line)] last:border-0 ${
                  isMine
                    ? "bg-[var(--highlight)]"
                    : "odd:bg-transparent even:bg-[var(--surface-muted)]/40"
                }`}
              >
                <td className="tabular-nums px-3 py-1.5 text-right text-[var(--muted)]">{row.rank}</td>
                <td className="px-3 py-1.5">
                  <span className={isMine ? "font-semibold text-[var(--accent)]" : ""}>{row.name}</span>
                  {isMine && (
                    <span className="ml-2 rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--accent)]">
                      You
                    </span>
                  )}
                </td>
                <td className="tabular-nums px-4 py-2.5 text-right">{fmt(row.avgOpponentRank)}</td>
                <td className="tabular-nums px-4 py-2.5 text-right">{fmt(row.opponentWinPct, { pct: true })}</td>
                <td className="tabular-nums px-4 py-2.5 text-right">{fmt(row.avgPtsAllowed)}</td>
                <td className="tabular-nums px-4 py-2.5 text-right">
                  {fmt(row.avgPtsAllowedVsTop6)}
                  {row.gamesVsTop6 > 0 && (
                    <span className="ml-1 text-xs text-[var(--muted)]">({row.gamesVsTop6})</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="border-t border-[var(--line)] px-4 py-2 text-xs text-[var(--muted)]">
        Lower avg. opponent rank and higher opponent win % indicate a tougher schedule. Number in
        parentheses is games played against current top-6 teams.
      </p>
    </div>
  );
}
