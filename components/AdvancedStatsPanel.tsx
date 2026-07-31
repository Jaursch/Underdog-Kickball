"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ColleyRating, Team, TeamSos } from "@/lib/types";
import { MY_TEAM_ID } from "@/lib/scrape/constants";

type Row = TeamSos & {
  name: string;
  standingsRank: number;
  colleyRank: number;
  rating: number;
  delta: number;
};

type SortKey =
  | "colleyRank"
  | "delta"
  | "rating"
  | "avgOpponentRank"
  | "opponentWinPct"
  | "avgPtsScoredVsTop6"
  | "avgPtsAllowedVsTop6";

const columns: { key: SortKey; label: string; hint: string }[] = [
  { key: "delta", label: "Δ", hint: "Colley rank minus standings rank (▲ = underrated by standings)" },
  { key: "rating", label: "Rating", hint: "Colley rating: schedule-adjusted strength, 0–1 scale" },
  { key: "avgOpponentRank", label: "Opp Rank", hint: "Average standings rank of opponents played" },
  { key: "opponentWinPct", label: "Opp Win %", hint: "Average win % of opponents played" },
  { key: "avgPtsScoredVsTop6", label: "Scored/G (T6)", hint: "Average points scored per game against current top-6 teams" },
  { key: "avgPtsAllowedVsTop6", label: "Allowed/G (T6)", hint: "Average points allowed per game against current top-6 teams" },
];

function top6GamesHint(count: number): string {
  return `Based on ${count} game${count === 1 ? "" : "s"} played against current top-6 teams`;
}

function fmt(value: number | null, opts: { pct?: boolean; digits?: number } = {}): string {
  if (value === null) return "—";
  if (opts.pct) return `${(value * 100).toFixed(0)}%`;
  return value.toFixed(opts.digits ?? 1);
}

function deltaLabel(delta: number): string {
  if (delta === 0) return "—";
  return delta > 0 ? `▲${delta}` : `▼${Math.abs(delta)}`;
}

function deltaClass(delta: number): string {
  if (delta > 0) return "text-[var(--positive)]";
  if (delta < 0) return "text-[var(--negative)]";
  return "text-[var(--muted)]";
}

export default function AdvancedStatsPanel({
  teams,
  sos,
  colley,
}: {
  teams: Team[];
  sos: TeamSos[];
  colley: ColleyRating[];
}) {
  const router = useRouter();
  const [sortKey, setSortKey] = useState<SortKey>("colleyRank");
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

  const rows: Row[] = useMemo(() => {
    const teamById = new Map(teams.map((t) => [t.id, t]));
    const sosById = new Map(sos.map((s) => [s.teamId, s]));
    return colley.map((c) => {
      const team = teamById.get(c.teamId)!;
      const s = sosById.get(c.teamId)!;
      return {
        ...s,
        name: team.name,
        standingsRank: team.overallRank,
        colleyRank: c.colleyRank,
        rating: c.rating,
        delta: team.overallRank - c.colleyRank,
      };
    });
  }, [teams, sos, colley]);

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
      setAsc(key === "colleyRank");
    }
  }

  return (
    <div ref={containerRef} className="overflow-x-auto rounded-lg border border-[var(--line)] bg-[var(--surface)]">
      <table className="w-full min-w-[860px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-[var(--line)] bg-[var(--surface-muted)] text-left text-xs uppercase tracking-wide text-[var(--muted)]">
            <th
              title="Colley method rank: schedule-adjusted 'true' ranking"
              onClick={() => handleSort("colleyRank")}
              className="cursor-pointer select-none px-3 py-1.5 text-right font-medium hover:text-[var(--accent)]"
            >
              #
              {sortKey === "colleyRank" && <span className="ml-1">{asc ? "▲" : "▼"}</span>}
            </th>
            <th className="px-3 py-1.5 font-medium">Team</th>
            {columns.map((col) => (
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
          {sorted.map((row, i) => {
            const isMine = row.teamId === MY_TEAM_ID;
            return (
              <tr
                key={row.teamId}
                onClick={() => router.push(`/team/${row.teamId}`)}
                style={{ transitionDelay: `${i * 35}ms` }}
                className={`origin-top cursor-pointer border-b border-[var(--line)] transition-all duration-300 ease-out last:border-0 ${
                  rowsVisible ? "scale-y-100 opacity-100" : "scale-y-95 opacity-0"
                } ${
                  isMine
                    ? "bg-[var(--highlight)] hover:bg-[var(--highlight)]/70"
                    : "odd:bg-transparent even:bg-[var(--surface-muted)]/40 hover:bg-[var(--accent-soft)]/40"
                }`}
              >
                <td className="tabular-nums px-3 py-1.5 text-right font-semibold">{row.colleyRank}</td>
                <td className="px-3 py-1.5">
                  <Link
                    href={`/team/${row.teamId}`}
                    className={isMine ? "font-semibold text-[var(--accent)] hover:underline" : "hover:text-[var(--accent)] hover:underline"}
                  >
                    {row.name}
                  </Link>
                  {isMine && (
                    <span className="ml-2 rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--accent)]">
                      Me
                    </span>
                  )}
                </td>
                <td className={`tabular-nums px-4 py-2.5 text-right font-medium ${deltaClass(row.delta)}`}>
                  {deltaLabel(row.delta)}
                </td>
                <td className="tabular-nums px-4 py-2.5 text-right">{row.rating.toFixed(3)}</td>
                <td className="tabular-nums px-4 py-2.5 text-right">{fmt(row.avgOpponentRank)}</td>
                <td className="tabular-nums px-4 py-2.5 text-right">{fmt(row.opponentWinPct, { pct: true })}</td>
                <td className="tabular-nums px-4 py-2.5 text-right" title={top6GamesHint(row.gamesVsTop6)}>
                  {fmt(row.avgPtsScoredVsTop6)}
                  {row.gamesVsTop6 > 0 && (
                    <span className="ml-1 text-xs text-[var(--muted)]">({row.gamesVsTop6})</span>
                  )}
                </td>
                <td className="tabular-nums px-4 py-2.5 text-right" title={top6GamesHint(row.gamesVsTop6)}>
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
      <ul className="list-disc space-y-1 border-t border-[var(--line)] px-4 py-2 pl-8 text-xs text-[var(--muted)]">
        <li>
          # is the Colley-method rank, a schedule-adjusted "true" ranking computed league-wide (across
          all divisions) from regular-season and playoff results.
        </li>
        <li>Δ compares it to the league-wide standings rank (▲ = ranked higher than standings suggest).</li>
        <li>Lower Opp Rank and higher Opp Win % indicate a tougher schedule.</li>
        <li>
          Scored/G (T6) and Allowed/G (T6) are per-game averages against current top-6 teams only; the
          (#) is how many such games that average is based on.
        </li>
      </ul>
    </div>
  );
}
