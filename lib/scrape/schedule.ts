import * as cheerio from "cheerio";
import { SCHEDULE_URL, fetchHtml } from "./constants";
import type { Game } from "../types";

function parseScoreText(text: string): number | null {
  const trimmed = text.trim();
  if (!trimmed) return null;
  const match = trimmed.match(/-?\d+/);
  return match ? parseInt(match[0], 10) : null;
}

export async function fetchSchedule(): Promise<Game[]> {
  const html = await fetchHtml(SCHEDULE_URL);
  const $ = cheerio.load(html);
  const games: Game[] = [];

  $("td[data-teamoneid][data-teamtwoid]").each((_, el) => {
    const $cell = $(el);
    const teamOneId = $cell.attr("data-teamoneid")!;
    const teamTwoId = $cell.attr("data-teamtwoid")!;
    const date = $cell.attr("data-gamedate")!;
    const gametime = $cell.attr("data-gametime") ?? "";
    const rawField = $cell.attr("data-gamefield") ?? "";
    const fieldNumber = rawField.split("_").pop();
    const field = fieldNumber ? `Field ${fieldNumber}` : "";
    const time = gametime.replace(/^(\d+)-(\d+)-\d+$/, (_m, h, m) => `${h}:${m}`);

    // Both team links live under .scheduledTeams; the score for each team
    // is the .scoreDisplay span immediately following that team's link.
    const teamOneLink = $cell.find("a.gameCellTeamOne").first();
    const teamTwoLink = $cell.find("a.gameCellTeamTwo").first();
    const scoreOne = parseScoreText(teamOneLink.nextAll(".scoreDisplay").first().text());
    const scoreTwo = parseScoreText(teamTwoLink.nextAll(".scoreDisplay").first().text());

    games.push({
      date,
      time,
      field,
      teamOneId,
      teamTwoId,
      scoreOne,
      scoreTwo,
      completed: scoreOne !== null && scoreTwo !== null,
    });
  });

  return games;
}
