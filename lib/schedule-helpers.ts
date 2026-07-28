import type { Game } from "./types";

export type GameResult = "W" | "L" | "T";

function parseTimeMinutes(time: string): number {
  const match = time.match(/(\d+):(\d+)\s*(AM|PM)/i);
  if (!match) return 0;
  let hours = parseInt(match[1], 10) % 12;
  if (match[3].toUpperCase() === "PM") hours += 12;
  return hours * 60 + parseInt(match[2], 10);
}

function gameSortKey(game: Game): string {
  return `${game.date}T${String(parseTimeMinutes(game.time)).padStart(4, "0")}`;
}

function teamGames(teamId: string, games: Game[]): Game[] {
  return games
    .filter((g) => g.teamOneId === teamId || g.teamTwoId === teamId)
    .sort((a, b) => gameSortKey(a).localeCompare(gameSortKey(b)));
}

function resultFor(teamId: string, game: Game): GameResult | null {
  if (game.scoreOne === null || game.scoreTwo === null) return null;
  const isTeamOne = game.teamOneId === teamId;
  const own = isTeamOne ? game.scoreOne : game.scoreTwo;
  const opp = isTeamOne ? game.scoreTwo : game.scoreOne;
  if (own === opp) return "T";
  return own > opp ? "W" : "L";
}

// Oldest-to-newest results for a team's last `count` completed games.
export function getRecentForm(teamId: string, games: Game[], count = 3): GameResult[] {
  const completed = teamGames(teamId, games).filter((g) => g.completed);
  return completed
    .slice(-count)
    .map((g) => resultFor(teamId, g))
    .filter((r): r is GameResult => r !== null);
}

export function getLastResult(teamId: string, games: Game[]): { game: Game; result: GameResult } | null {
  const completed = teamGames(teamId, games).filter((g) => g.completed);
  const game = completed.at(-1);
  if (!game) return null;
  const result = resultFor(teamId, game);
  return result ? { game, result } : null;
}

export function getNextGame(teamId: string, games: Game[]): Game | null {
  const upcoming = teamGames(teamId, games).filter((g) => !g.completed);
  return upcoming[0] ?? null;
}

export function opponentId(teamId: string, game: Game): string {
  return game.teamOneId === teamId ? game.teamTwoId : game.teamOneId;
}

export function getPointsScored(teamId: string, games: Game[]): number {
  return teamGames(teamId, games)
    .filter((g) => g.completed)
    .reduce((sum, g) => {
      const own = g.teamOneId === teamId ? g.scoreOne : g.scoreTwo;
      return sum + (own ?? 0);
    }, 0);
}

export function formatGameDate(date: string, time: string): string {
  const parsed = new Date(`${date}T00:00:00`);
  return `${parsed.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}, ${time}`;
}
