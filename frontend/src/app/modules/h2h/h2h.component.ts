import { Component } from '@angular/core';
import { AnalyticsService } from '../../core/services/analytics.service';
import { SportsService } from '../../core/services/sports.service';
import { H2HStats } from '../../core/models/analytics.model';

@Component({
  standalone: false,
  selector: 'app-h2h',
  template: `
    <div class="container">
      <h1>Comparacion Head-to-Head</h1>

      <div class="selectors">
        <mat-form-field appearance="outline">
          <mat-label>Equipo A</mat-label>
          <input matInput [matAutocomplete]="autoA" [(ngModel)]="teamASearch" (ngModelChange)="searchTeam('A', $event)" />
          <mat-autocomplete #autoA="matAutocomplete" (optionSelected)="selectTeam('A', $event.option.value)">
            <mat-option *ngFor="let t of teamAResults" [value]="t">
              {{ t.name }}
            </mat-option>
          </mat-autocomplete>
        </mat-form-field>
        <span class="vs">VS</span>
        <mat-form-field appearance="outline">
          <mat-label>Equipo B</mat-label>
          <input matInput [matAutocomplete]="autoB" [(ngModel)]="teamBSearch" (ngModelChange)="searchTeam('B', $event)" />
          <mat-autocomplete #autoB="matAutocomplete" (optionSelected)="selectTeam('B', $event.option.value)">
            <mat-option *ngFor="let t of teamBResults" [value]="t">
              {{ t.name }}
            </mat-option>
          </mat-autocomplete>
        </mat-form-field>
        <button mat-raised-button color="primary" (click)="loadH2H()" [disabled]="!teamAId || !teamBId">
          Comparar
        </button>
      </div>

      <mat-card *ngIf="stats" class="results">
        <mat-card-header><mat-card-title>Resultados H2H</mat-card-title></mat-card-header>
        <mat-card-content>
          <div class="h2h-grid">
            <div class="h2h-stat">
              <span class="label">Partidos</span>
              <span class="value">{{ stats.total }}</span>
            </div>
            <div class="h2h-stat">
              <span class="label">Victorias A</span>
              <span class="value">{{ stats.team_a_wins }}</span>
            </div>
            <div class="h2h-stat">
              <span class="label">Victorias B</span>
              <span class="value">{{ stats.team_b_wins }}</span>
            </div>
            <div class="h2h-stat">
              <span class="label">Empates</span>
              <span class="value">{{ stats.draws }}</span>
            </div>
            <div class="h2h-stat">
              <span class="label">Over 2.5</span>
              <span class="value">{{ stats.over_2_5_pct }}%</span>
            </div>
            <div class="h2h-stat">
              <span class="label">BTTS</span>
              <span class="value">{{ stats.btts_pct }}%</span>
            </div>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .container { padding: 2rem; max-width: 800px; margin: 0 auto; }
    .selectors { display: flex; gap: 1rem; align-items: center; flex-wrap: wrap; }
    .vs { font-size: 1.5rem; font-weight: bold; }
    .results { margin-top: 2rem; }
    .h2h-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; }
    .h2h-stat { text-align: center; padding: 1rem; }
    .h2h-stat .label { display: block; color: gray; font-size: 0.9rem; }
    .h2h-stat .value { display: block; font-size: 1.5rem; font-weight: bold; }
  `],
})
export class H2HComponent {
  teamASearch = '';
  teamBSearch = '';
  teamAResults: any[] = [];
  teamBResults: any[] = [];
  teamAId = '';
  teamBId = '';
  stats: H2HStats | null = null;

  constructor(
    private sports: SportsService,
    private analytics: AnalyticsService,
  ) {}

  searchTeam(side: 'A' | 'B', q: string): void {
    this.sports.getTeams(q).subscribe(res => {
      const items = res.results || res;
      if (side === 'A') this.teamAResults = items;
      else this.teamBResults = items;
    });
  }

  selectTeam(side: 'A' | 'B', team: any): void {
    if (side === 'A') {
      this.teamAId = team.id;
      this.teamASearch = team.name;
    } else {
      this.teamBId = team.id;
      this.teamBSearch = team.name;
    }
  }

  loadH2H(): void {
    this.analytics.getH2HStats(this.teamAId, this.teamBId).subscribe(s => this.stats = s);
  }
}
