"use client";

import { useState } from "react";
import type { RankSnapshot } from "@/lib/rank-history";

const WIDTH = 640;
const HEIGHT = 220;
const PAD_LEFT = 28;
const PAD_RIGHT = 16;
const PAD_TOP = 16;
const PAD_BOTTOM = 28;

function formatShortDate(date: string): string {
  const parsed = new Date(`${date}T00:00:00`);
  return parsed.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function resultLabel(snapshot: RankSnapshot): string | null {
  if (!snapshot.result || snapshot.scoreFor === null || snapshot.scoreAgainst === null) return null;
  const verb = snapshot.result === "W" ? "Won" : snapshot.result === "L" ? "Lost" : "Tied";
  return `${verb} ${snapshot.scoreFor}-${snapshot.scoreAgainst}${
    snapshot.opponentName ? ` vs. ${snapshot.opponentName}` : ""
  }`;
}

export default function RankTrendChart({
  history,
  teamCount,
}: {
  history: RankSnapshot[];
  teamCount: number;
}) {
  const [hoverIndex, setHoverIndex] = useState(history.length - 1);

  if (history.length < 2) {
    return <p className="text-sm text-[var(--muted)]">Not enough completed games yet to show a trend.</p>;
  }

  const innerWidth = WIDTH - PAD_LEFT - PAD_RIGHT;
  const innerHeight = HEIGHT - PAD_TOP - PAD_BOTTOM;

  const xFor = (i: number) => PAD_LEFT + (i / (history.length - 1)) * innerWidth;
  const yFor = (rank: number) => PAD_TOP + ((rank - 1) / (teamCount - 1)) * innerHeight;

  const colleyPoints = history.map((h, i) => [xFor(i), yFor(h.colleyRank)] as const);
  const standingsPoints = history.map((h, i) => [xFor(i), yFor(h.standingsRank)] as const);

  const toPath = (points: readonly (readonly [number, number])[]) =>
    points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x},${y}`).join(" ");

  const yTicks = [1, Math.ceil(teamCount / 2), teamCount];
  const hovered = history[hoverIndex];

  function handleMove(e: React.PointerEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * WIDTH;
    const ratio = Math.min(1, Math.max(0, (x - PAD_LEFT) / innerWidth));
    const i = Math.round(ratio * (history.length - 1));
    setHoverIndex(i);
  }

  return (
    <div>
      <div className="mb-2 flex items-center gap-4 text-xs text-[var(--muted)]">
        <span className="flex items-center gap-1.5">
          <span className="h-0.5 w-4 rounded-full" style={{ backgroundColor: "var(--chart-colley)" }} />
          Colley power rank
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-0.5 w-4 rounded-full" style={{ backgroundColor: "var(--chart-standings)" }} />
          Standings rank
        </span>
      </div>

      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="w-full touch-none"
        onPointerMove={handleMove}
        onPointerLeave={() => setHoverIndex(history.length - 1)}
        role="img"
        aria-label="Line chart of Colley power rank and standings rank over the season, lower is better"
      >
        {yTicks.map((rank) => (
          <g key={rank}>
            <line
              x1={PAD_LEFT}
              x2={WIDTH - PAD_RIGHT}
              y1={yFor(rank)}
              y2={yFor(rank)}
              stroke="var(--line)"
              strokeWidth={1}
            />
            <text x={4} y={yFor(rank) + 3} className="fill-[var(--muted)]" fontSize={10}>
              #{rank}
            </text>
          </g>
        ))}

        <path d={toPath(standingsPoints)} fill="none" stroke="var(--chart-standings)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        <path d={toPath(colleyPoints)} fill="none" stroke="var(--chart-colley)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />

        {standingsPoints.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={4} fill="var(--chart-standings)" stroke="var(--surface)" strokeWidth={2} />
        ))}
        {colleyPoints.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={4} fill="var(--chart-colley)" stroke="var(--surface)" strokeWidth={2} />
        ))}

        {history.map((h, i) => (
          <text key={h.date} x={xFor(i)} y={HEIGHT - 8} textAnchor="middle" className="fill-[var(--muted)]" fontSize={10}>
            {formatShortDate(h.date)}
          </text>
        ))}

        <line
          x1={xFor(hoverIndex)}
          x2={xFor(hoverIndex)}
          y1={PAD_TOP}
          y2={HEIGHT - PAD_BOTTOM}
          stroke="var(--muted)"
          strokeWidth={1}
          strokeDasharray="3 3"
        />
      </svg>

      <div className="mt-1 min-h-[1.25rem] text-xs">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="font-medium text-[var(--foreground)]">{formatShortDate(hovered.date)}</span>
          <span className="flex items-center gap-1.5">
            <span className="h-0.5 w-3 rounded-full" style={{ backgroundColor: "var(--chart-colley)" }} />
            <span className="text-[var(--muted)]">Colley</span>
            <span className="font-semibold">#{hovered.colleyRank}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-0.5 w-3 rounded-full" style={{ backgroundColor: "var(--chart-standings)" }} />
            <span className="text-[var(--muted)]">Standings</span>
            <span className="font-semibold">#{hovered.standingsRank}</span>
          </span>
          {resultLabel(hovered) && <span className="text-[var(--muted)]">{resultLabel(hovered)}</span>}
        </div>
      </div>

      {/* table-layout: auto ignores a plain width:1px on <table>, so the sr-only
          box itself must be a div — the table just renders normally inside it. */}
      <div className="sr-only">
        <table>
          <caption>Rank history by game date, lower is better</caption>
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">Colley power rank</th>
              <th scope="col">Standings rank</th>
              <th scope="col">Result</th>
            </tr>
          </thead>
          <tbody>
            {history.map((h) => (
              <tr key={h.date}>
                <th scope="row">{formatShortDate(h.date)}</th>
                <td>{h.colleyRank}</td>
                <td>{h.standingsRank}</td>
                <td>{resultLabel(h) ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
