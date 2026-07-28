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
  const teams: Team[] = [];

  $("table.divisionStandings tbody tr").each((_, row) => {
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
    const rankingPoints = parseInt(
      $row.find("td:not(.teamRank):not(.teamName):not(.wld):not(.lastColumn)").text().trim(),
      10,
    );
    const pointsAllowed = parseInt($row.find("td.lastColumn").text().trim(), 10);

    teams.push({
      rank,
      id,
      slug,
      name,
      wins,
      losses,
      draws,
      rankingPoints: Number.isNaN(rankingPoints) ? 0 : rankingPoints,
      pointsAllowed: Number.isNaN(pointsAllowed) ? 0 : pointsAllowed,
    });
  });

  return teams.sort((a, b) => a.rank - b.rank);
}
