import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { SportsService } from '../../../core/services/sports.service';
import { AnalyticsService } from '../../../core/services/analytics.service';
import { Match } from '../../../core/models/match.model';
import { MatchProbabilities } from '../../../core/models/analytics.model';

@Component({
  standalone: false,
  selector: 'app-match-detail',
  template: `
    <div class="container" *ngIf="match">
      <h2>{{ match.home_team.name }} vs {{ match.away_team.name }}</h2>
      <p>{{ match.date | date:'fullDate' }} | {{ match.league.name }}</p>

      <div class="scoreboard" *ngIf="match.home_score != null">
        <span class="big-score">{{ match.home_score }}</span>
        <span class="big-score-sep">-</span>
        <span class="big-score">{{ match.away_score }}</span>
        <p *ngIf="match.home_penalty != null">Penales: {{ match.home_penalty }} - {{ match.away_penalty }}</p>
      </div>

      <mat-tab-group>
        <mat-tab label="Estadisticas">
          <table mat-table [dataSource]="match.statistics || []" class="stats-table">
            <ng-container matColumnDef="category">
              <th mat-header-cell *matHeaderCellDef>Estadistica</th>
              <td mat-cell *matCellDef="let stat">{{ stat.category }}</td>
            </ng-container>
            <ng-container matColumnDef="home">
              <th mat-header-cell *matHeaderCellDef>{{ match.home_team.short_name }}</th>
              <td mat-cell *matCellDef="let stat">{{ stat.home_value }}</td>
            </ng-container>
            <ng-container matColumnDef="away">
              <th mat-header-cell *matHeaderCellDef>{{ match.away_team.short_name }}</th>
              <td mat-cell *matCellDef="let stat">{{ stat.away_value }}</td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="['category', 'home', 'away']"></tr>
            <tr mat-row *matRowDef="let row; columns: ['category', 'home', 'away'];"></tr>
          </table>
        </mat-tab>
        <mat-tab label="Probabilidades">
          <mat-card *ngIf="probabilities">
            <mat-card-content>
              <div class="prob-grid">
                <div class="prob-item"><span>Over 1.5</span><span>{{ probabilities.over_1_5 }}%</span></div>
                <mat-divider></mat-divider>
                <div class="prob-item"><span>Over 2.5</span><span>{{ probabilities.over_2_5 }}%</span></div>
                <mat-divider></mat-divider>
                <div class="prob-item"><span>Over 3.5</span><span>{{ probabilities.over_3_5 }}%</span></div>
                <mat-divider></mat-divider>
                <div class="prob-item"><span>BTTS Yes</span><span>{{ probabilities.btts_yes }}%</span></div>
                <mat-divider></mat-divider>
                <div class="prob-item"><span>BTTS No</span><span>{{ probabilities.btts_no }}%</span></div>
              </div>
              <p class="sample-info">Basado en {{ probabilities.sample_size }} partidos historicos</p>
            </mat-card-content>
          </mat-card>
        </mat-tab>
      </mat-tab-group>
    </div>
  `,
  styles: [`
    .container { padding: 2rem; max-width: 800px; margin: 0 auto; }
    .scoreboard { text-align: center; font-size: 3rem; margin: 1rem 0; }
    .big-score { font-weight: bold; }
    .big-score-sep { margin: 0 1rem; }
    .stats-table { width: 100%; }
    .prob-grid { padding: 1rem; }
    .prob-item { display: flex; justify-content: space-between; padding: 0.5rem 0; font-size: 1.1rem; }
    .sample-info { text-align: center; color: gray; margin-top: 1rem; }
  `],
})
export class MatchDetailComponent implements OnInit {
  match: Match | null = null;
  probabilities: MatchProbabilities | null = null;

  constructor(
    private route: ActivatedRoute,
    private sports: SportsService,
    private analytics: AnalyticsService,
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.params['id'];
    this.sports.getMatch(id).subscribe(m => this.match = m);
    this.analytics.getMatchProbabilities(id).subscribe(p => this.probabilities = p);
  }
}
