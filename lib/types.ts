export interface Team {
  rank: number;
  id: string;
  slug: string;
  name: string;
  wins: number;
  losses: number;
  draws: number;
  rankingPoints: number;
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
  colleyRank: number;
}
