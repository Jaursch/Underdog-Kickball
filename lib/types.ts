export interface Team {
  rank: number; // rank within division (matches source site's "#" column)
  overallRank: number; // rank across all divisions, by ranking points (playoff tiebreak-friendly, cross-division comparisons)
  division?: string; // e.g. "Division 1"; undefined when the league has a single division (regular season)
  id: string;
  slug: string;
  name: string;
  wins: number;
  losses: number;
  draws: number;
  pointsAllowed: number; // season total, per standings page
}

export interface Game {
  date: string; // YYYY-MM-DD
  time: string; // e.g. "6:00 PM"
  field: string;
  teamOneId: string;
  teamTwoId: string;
  scoreOne: number | null;
  scoreTwo: number | null;
  completed: boolean;
}

export interface TeamSos {
  teamId: string;
  gamesPlayed: number;
  avgOpponentRank: number | null;
  opponentWinPct: number | null;
  avgPtsScoredVsTop6: number | null;
  avgPtsAllowedVsTop6: number | null;
  gamesVsTop6: number;
}

export interface ColleyRating {
  teamId: string;
  rating: number;
  colleyRank: number; // league-wide rank by rating
  divisionColleyRank: number; // rank by rating among division-mates only; equals colleyRank with a single division
}
