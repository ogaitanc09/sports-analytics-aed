import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { League } from '../models/league.model';
import { Team } from '../models/team.model';
import { Match } from '../models/match.model';

@Injectable({ providedIn: 'root' })
export class SportsService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getLeagues(country?: string, season?: string): Observable<any> {
    let params = new HttpParams();
    if (country) params = params.set('country', country);
    if (season) params = params.set('season', season);
    return this.http.get(`${this.apiUrl}/leagues/`, { params });
  }

  getLeague(id: string): Observable<League> {
    return this.http.get<League>(`${this.apiUrl}/leagues/${id}/`);
  }

  getLeagueMatches(id: string, page?: number): Observable<any> {
    let params = new HttpParams();
    if (page) params = params.set('page', page);
    return this.http.get(`${this.apiUrl}/leagues/${id}/matches/`, { params });
  }

  getTeams(search?: string): Observable<any> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    return this.http.get(`${this.apiUrl}/teams/`, { params });
  }

  getTeam(id: string): Observable<Team> {
    return this.http.get<Team>(`${this.apiUrl}/teams/${id}/`);
  }

  getTeamMatches(id: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/teams/${id}/matches/`);
  }

  getMatches(params?: any): Observable<any> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key]) httpParams = httpParams.set(key, params[key]);
      });
    }
    return this.http.get(`${this.apiUrl}/matches/`, { params: httpParams });
  }

  getMatch(id: string): Observable<Match> {
    return this.http.get<Match>(`${this.apiUrl}/matches/${id}/`);
  }
}
