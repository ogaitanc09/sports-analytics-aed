import { Component, OnInit } from '@angular/core';
import { SportsService } from '../../core/services/sports.service';
import { AnalyticsService } from '../../core/services/analytics.service';
import { Match } from '../../core/models/match.model';

@Component({
  standalone: false,
  selector: 'app-dashboard',
  template: `
    <div class="dashboard">
      <h1>Panel de Analisis Deportivo</h1>

      <mat-grid-list cols="3" rowHeight="200" gutterSize="16">
        <mat-grid-tile>
          <mat-card class="stat-card">
            <mat-card-header><mat-card-title>Ligas Disponibles</mat-card-title></mat-card-header>
            <mat-card-content><span class="stat-number">{{ leaguesCount }}</span></mat-card-content>
          </mat-card>
        </mat-grid-tile>
        <mat-grid-tile>
          <mat-card class="stat-card">
            <mat-card-header><mat-card-title>Equipos</mat-card-title></mat-card-header>
            <mat-card-content><span class="stat-number">{{ teamsCount }}</span></mat-card-content>
          </mat-card>
        </mat-grid-tile>
        <mat-grid-tile>
          <mat-card class="stat-card">
            <mat-card-header><mat-card-title>Partidos</mat-card-title></mat-card-header>
            <mat-card-content><span class="stat-number">{{ matchesCount }}</span></mat-card-content>
          </mat-card>
        </mat-grid-tile>
      </mat-grid-list>

      <h2>Ultimos Partidos</h2>
      <div class="matches-list">
        <app-match-card *ngFor="let m of recentMatches" [match]="m"></app-match-card>
      </div>
    </div>
  `,
  styles: [`
    .dashboard { padding: 2rem; }
    .stat-card { width: 100%; height: 100%; display: flex; flex-direction: column; justify-content: center; }
    .stat-number { font-size: 3rem; font-weight: bold; text-align: center; display: block; }
    .matches-list { max-width: 600px; }
    h2 { margin-top: 2rem; }
  `],
})
export class DashboardComponent implements OnInit {
  leaguesCount = 0;
  teamsCount = 0;
  matchesCount = 0;
  recentMatches: Match[] = [];

  constructor(private sports: SportsService, private analytics: AnalyticsService) {}

  ngOnInit(): void {
    this.sports.getLeagues().subscribe(res => this.leaguesCount = res.count || res.results?.length || 0);
    this.sports.getTeams().subscribe(res => this.teamsCount = res.count || res.results?.length || 0);
    this.sports.getMatches().subscribe(res => {
      const items = res.results || res;
      this.matchesCount = res.count || items.length;
      this.recentMatches = items.slice(0, 10);
    });
  }
}
