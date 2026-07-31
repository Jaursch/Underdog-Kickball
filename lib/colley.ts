import type { ColleyRating, Game, Team } from "./types";

// Gaussian elimination with partial pivoting. `a` is mutated; returns the solution vector.
function solveLinearSystem(a: number[][], b: number[]): number[] {
  const n = b.length;
  const m = a.map((row) => [...row]);
  const x = [...b];

  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(m[row][col]) > Math.abs(m[pivot][col])) pivot = row;
    }
    [m[col], m[pivot]] = [m[pivot], m[col]];
    [x[col], x[pivot]] = [x[pivot], x[col]];

    for (let row = col + 1; row < n; row++) {
      const factor = m[row][col] / m[col][col];
      for (let k = col; k < n; k++) m[row][k] -= factor * m[col][k];
      x[row] -= factor * x[col];
    }
  }

  const result = new Array(n).fill(0);
  for (let row = n - 1; row >= 0; row--) {
    let sum = x[row];
    for (let k = row + 1; k < n; k++) sum -= m[row][k] * result[k];
    result[row] = sum / m[row][row];
  }
  return result;
}

// Colley Matrix Method: solves for ratings that are self-consistent with every
// team's full set of regular-season results, adjusting for strength of schedule
// without needing margin of victory.
export function computeColleyRatings(teams: Team[], games: Game[]): ColleyRating[] {
  const n = teams.length;
  const index = new Map(teams.map((t, i) => [t.id, i]));

  const matrix: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  const b: number[] = new Array(n).fill(1);
  for (let i = 0; i < n; i++) matrix[i][i] = 2;

  for (const game of games) {
    if (!game.completed || game.scoreOne === null || game.scoreTwo === null) continue;
    const i = index.get(game.teamOneId);
    const j = index.get(game.teamTwoId);
    if (i === undefined || j === undefined || i === j) continue;

    matrix[i][i] += 1;
    matrix[j][j] += 1;
    matrix[i][j] -= 1;
    matrix[j][i] -= 1;

    if (game.scoreOne > game.scoreTwo) {
      b[i] += 0.5;
      b[j] -= 0.5;
    } else if (game.scoreTwo > game.scoreOne) {
      b[j] += 0.5;
      b[i] -= 0.5;
    }
  }

  const ratings = solveLinearSystem(matrix, b);

  const withColleyRank = teams
    .map((team, i) => ({ teamId: team.id, division: team.division, rating: ratings[i] }))
    .sort((a, b2) => b2.rating - a.rating)
    .map((r, i) => ({ ...r, colleyRank: i + 1 }));

  const divisionColleyRankById = new Map<string, number>();
  const byDivision = new Map<string | undefined, typeof withColleyRank>();
  for (const r of withColleyRank) {
    const list = byDivision.get(r.division);
    if (list) list.push(r);
    else byDivision.set(r.division, [r]);
  }
  for (const group of byDivision.values()) {
    group.forEach((r, i) => divisionColleyRankById.set(r.teamId, i + 1));
  }

  return withColleyRank.map(({ division: _division, ...r }) => ({
    ...r,
    divisionColleyRank: divisionColleyRankById.get(r.teamId) ?? r.colleyRank,
  }));
}
