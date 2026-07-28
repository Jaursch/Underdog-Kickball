// Colley ratings aren't a calibrated probability model on their own — this maps the
// rating gap through a logistic curve (same shape as Elo win expectancy) to produce a
// rough win estimate. The scale constant is a reasonable guess, not fit to real history,
// since a 6-game season doesn't give enough data to calibrate one. Treat the output as
// an estimate, not a precise forecast.
const SCALE = 0.5;

export function predictWinProbability(ratingA: number, ratingB: number): number {
  const exponent = -(ratingA - ratingB) / SCALE;
  return 1 / (1 + Math.pow(10, exponent));
}
