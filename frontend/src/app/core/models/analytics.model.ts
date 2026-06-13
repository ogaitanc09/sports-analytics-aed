export interface TeamFormEntry {
  match_id: string;
  opponent: string;
  result: 'W' | 'D' | 'L';
  gf: number;
  ga: number;
  date: string;
}

export interface TeamAverages {
  home: { avg_goals_for: number; avg_goals_against: number; matches: number };
  away: { avg_goals_for: number; avg_goals_against: number; matches: number };
  overall: { avg_goals_for: number; avg_goals_against: number; matches: number };
}

export interface MatchProbabilities {
  over_1_5: number;
  over_2_5: number;
  over_3_5: number;
  btts_yes: number;
  btts_no: number;
  home_win: number;
  draw: number;
  away_win: number;
  sample_size: number;
}

export interface H2HStats {
  total: number;
  team_a_wins: number;
  team_b_wins: number;
  draws: number;
  team_a_goals: number;
  team_b_goals: number;
  avg_goals: number;
  over_2_5_pct: number;
  btts_pct: number;
}

export interface TeamComparison {
  team: { id: string; name: string; logo_url: string };
  last_5_form: string;
  averages: TeamAverages;
}
