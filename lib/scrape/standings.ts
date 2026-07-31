import * as cheerio from "cheerio";
import { STANDINGS_URL, fetchHtml } from "./constants";
import type { Team } from "../types";

function parseTeamLink(href: string): { id: string; slug: string } {
  const match = href.match(/\/team\/(\d+)\/([^/]+)/);
  if (!match) throw new Error(`Unexpected team link format: ${href}`);
  return { id: match[1], slug: match[2] };
}

export async function fetchStandings(): Promise<Team[]> {
  const html = await fetchHtml(STANDINGS_URL);
  const $ = cheerio.load(html);
  const teams: (Team & { rankingPoints: number })[] = [];

  // Outside of playoffs the league has a single division; during playoffs the site
  // renders one <h2 class="divisionName">…</h2> + <table class="divisionStandings">
  // pair per division. Handle any number of divisions (1, 2, or more).
  $("table.divisionStandings").each((_, table) => {
    const $table = $(table);
    const headingText = $table.prev("h2.divisionName").text().trim();
    const division = headingText ? headingText.replace(/\s*Standings\s*$/i, "").trim() : undefined;

    $table.find("tbody tr").each((_, row) => {
      const $row = $(row);
      const rank = parseInt($row.find("td.teamRank").text().trim(), 10);
      const link = $row.find("td.teamName a.teamPageLink");
      const href = link.attr("href");
      if (!href || Number.isNaN(rank)) return;

      const { id, slug } = parseTeamLink(href);
      const name = link.text().trim();
      const wldCells = $row.find("td.wld");
      const wins = parseInt($(wldCells[0]).text().trim(), 10);
      const losses = parseInt($(wldCells[1]).text().trim(), 10);
      const draws = parseInt($(wldCells[2]).text().trim(), 10);
      const pointsAllowedCell = $row.find("td.lastColumn");
      const pointsAllowed = parseInt(pointsAllowedCell.text().trim(), 10);
      const rankingPoints = parseInt(pointsAllowedCell.prev().text().trim(), 10);

      teams.push({
        rank,
        overallRank: rank, // placeholder; replaced below once all divisions are collected
        division,
        id,
        slug,
        name,
        wins,
        losses,
        draws,
        pointsAllowed: Number.isNaN(pointsAllowed) ? 0 : pointsAllowed,
        rankingPoints: Number.isNaN(rankingPoints) ? 0 : rankingPoints,
      });
    });
  });

  // Cross-division rank (by ranking points, points-allowed tiebreak) — used anywhere
  // ranks need to be compared league-wide instead of within a single division.
  const overallRankById = new Map(
    teams
      .slice()
      .sort((a, b) => b.rankingPoints - a.rankingPoints || a.pointsAllowed - b.pointsAllowed)
      .map((t, i) => [t.id, i + 1] as const),
  );

  return teams
    .map(({ rankingPoints: _rankingPoints, ...team }) => ({
      ...team,
      overallRank: overallRankById.get(team.id) ?? team.rank,
    }))
    .sort((a, b) => (a.division ?? "").localeCompare(b.division ?? "") || a.rank - b.rank);
}
