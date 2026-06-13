import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  TeamFormEntry, TeamAverages, MatchProbabilities, H2HStats, TeamComparison,
} from '../models/analytics.model';

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private apiUrl = `${environment.apiUrl}/analytics`;

  constructor(private http: HttpClient) {}

  getTeamForm(teamId: string, limit = 10): Observable<{ team_id: string; form: TeamFormEntry[] }> {
    return this.http.get<any>(`${this.apiUrl}/teams/${teamId}/form/`, {
      params: new HttpParams().set('limit', limit),
    });
  }

  getTeamAverages(teamId: string): Observable<TeamAverages & { team_id: string }> {
    return this.http.get<any>(`${this.apiUrl}/teams/${teamId}/averages/`);
  }

  getMatchProbabilities(matchId: string): Observable<MatchProbabilities> {
    return this.http.get<MatchProbabilities>(`${this.apiUrl}/matches/${matchId}/probabilities/`);
  }

  getH2HStats(teamA: string, teamB: string): Observable<H2HStats> {
    return this.http.get<H2HStats>(`${this.apiUrl}/h2h/stats/`, {
      params: new HttpParams().set('team_a', teamA).set('team_b', teamB),
    });
  }

  compareTeams(teamIds: string[]): Observable<{ comparison: TeamComparison[] }> {
    return this.http.get<any>(`${this.apiUrl}/compare/`, {
      params: { teams: teamIds },
    });
  }
}
