import { Team } from './team.model';
import { League } from './league.model';

export interface MatchStatistic {
  category: string;
  home_value: string;
  away_value: string;
  period: string;
}

export interface Match {
  id: string;
  external_id: string;
  league: League;
  home_team: Team;
  away_team: Team;
  stage: string;
  status: string;
  date: string;
  home_score: number | null;
  away_score: number | null;
  home_penalty: number | null;
  away_penalty: number | null;
  venue: string;
  referee: string;
  statistics?: MatchStatistic[];
}
