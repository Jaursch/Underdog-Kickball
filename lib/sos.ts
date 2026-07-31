import type { Game, Team, TeamSos } from "./types";

function winPct(team: Team): number {
  const total = team.wins + team.losses + team.draws;
  return total > 0 ? team.wins / total : 0;
}

export function computeStrengthOfSchedule(teams: Team[], games: Game[]): TeamSos[] {
  const teamById = new Map(teams.map((t) => [t.id, t]));
  const top6Ids = new Set(
    teams
      .slice()
      .sort((a, b) => a.overallRank - b.overallRank)
      .slice(0, 6)
      .map((t) => t.id),
  );

  return teams.map((team) => {
    const completedGames = games.filter(
      (g) => g.completed && (g.teamOneId === team.id || g.teamTwoId === team.id),
    );

    const opponentRanks: number[] = [];
    const opponentWinPcts: number[] = [];
    const ptsScoredVsTop6: number[] = [];
    const ptsAllowedVsTop6: number[] = [];

    for (const game of completedGames) {
      const isTeamOne = game.teamOneId === team.id;
      const opponentId = isTeamOne ? game.teamTwoId : game.teamOneId;
      const opponent = teamById.get(opponentId);
      const pointsScoredThisGame = isTeamOne ? game.scoreOne : game.scoreTwo;
      const pointsAllowedThisGame = isTeamOne ? game.scoreTwo : game.scoreOne;

      if (opponent) {
        opponentRanks.push(opponent.overallRank);
        opponentWinPcts.push(winPct(opponent));
      }
      if (top6Ids.has(opponentId)) {
        if (pointsScoredThisGame !== null) ptsScoredVsTop6.push(pointsScoredThisGame);
        if (pointsAllowedThisGame !== null) ptsAllowedVsTop6.push(pointsAllowedThisGame);
      }
    }

    const avg = (arr: number[]) =>
      arr.length > 0 ? arr.reduce((sum, v) => sum + v, 0) / arr.length : null;

    return {
      teamId: team.id,
      gamesPlayed: completedGames.length,
      avgOpponentRank: avg(opponentRanks),
      opponentWinPct: avg(opponentWinPcts),
      avgPtsScoredVsTop6: avg(ptsScoredVsTop6),
      avgPtsAllowedVsTop6: avg(ptsAllowedVsTop6),
      gamesVsTop6: ptsAllowedVsTop6.length,
    };
  });
}
