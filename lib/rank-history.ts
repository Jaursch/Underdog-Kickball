import type { Game, Team } from "./types";
import { computeColleyRatings } from "./colley";

export interface RankSnapshot {
  date: string;
  standingsRank: number;
  colleyRank: number;
}

// Reproduces the site's standings order (verified against live data: 2 pts per win,
// 1 per tie, ties broken by fewer points allowed) so it can be replayed at any cutoff date.
function simulateStandingsRanks(teamIds: string[], gamesUpTo: Game[]): Map<string, number> {
  const stats = new Map(teamIds.map((id) => [id, { points: 0, allowed: 0 }]));
  for (const g of gamesUpTo) {
    if (!g.completed || g.scoreOne === null || g.scoreTwo === null) continue;
    const one = stats.get(g.teamOneId);
    const two = stats.get(g.teamTwoId);
    if (one) {
      if (g.scoreOne > g.scoreTwo) one.points += 2;
      else if (g.scoreOne === g.scoreTwo) one.points += 1;
      one.allowed += g.scoreTwo;
    }
    if (two) {
      if (g.scoreTwo > g.scoreOne) two.points += 2;
      else if (g.scoreOne === g.scoreTwo) two.points += 1;
      two.allowed += g.scoreOne;
    }
  }

  const ranked = [...stats.entries()].sort((a, b) => {
    if (b[1].points !== a[1].points) return b[1].points - a[1].points;
    return a[1].allowed - b[1].allowed;
  });

  const rankById = new Map<string, number>();
  ranked.forEach(([id], i) => rankById.set(id, i + 1));
  return rankById;
}

function teamsPlayedAsOf(teamIds: string[], games: Game[], cutoffDate: string): number {
  const played = new Set<string>();
  for (const g of games) {
    if (g.completed && g.date <= cutoffDate) {
      played.add(g.teamOneId);
      played.add(g.teamTwoId);
    }
  }
  return teamIds.filter((id) => played.has(id)).length;
}

// Standings/Colley rank for one team after each completed game-day, so far this season.
// Before every team has played at least once, winless-and-gameless teams tie at a neutral
// rating and the ordering is just array order — those early cutoffs are skipped.
export function getRankHistory(teamId: string, teams: Team[], games: Game[]): RankSnapshot[] {
  const teamIds = teams.map((t) => t.id);
  const completedDates = [...new Set(games.filter((g) => g.completed).map((g) => g.date))].sort();

  const firstFullDate = completedDates.find(
    (d) => teamsPlayedAsOf(teamIds, games, d) === teamIds.length,
  );
  const relevantDates = firstFullDate ? completedDates.filter((d) => d >= firstFullDate) : completedDates;

  return relevantDates.map((cutoffDate) => {
    const gamesUpTo = games.filter((g) => g.completed && g.date <= cutoffDate);
    const standingsRanks = simulateStandingsRanks(teamIds, gamesUpTo);
    const colley = computeColleyRatings(teams, gamesUpTo);
    const colleyRank = colley.find((c) => c.teamId === teamId)?.colleyRank ?? teams.length;
    return {
      date: cutoffDate,
      standingsRank: standingsRanks.get(teamId) ?? teams.length,
      colleyRank,
    };
  });
}
