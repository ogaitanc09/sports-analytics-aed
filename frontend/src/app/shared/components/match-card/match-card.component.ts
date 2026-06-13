import { Component, Input } from '@angular/core';
import { Match } from '../../../core/models/match.model';

@Component({
  standalone: false,
  selector: 'app-match-card',
  template: `
    <mat-card class="match-card" *ngIf="match" [routerLink]="['/matches', match.id]">
      <mat-card-content>
        <div class="match-teams">
          <div class="team home">
            <img *ngIf="match.home_team.logo_url" [src]="match.home_team.logo_url" class="team-logo" />
            <span>{{ match.home_team.short_name || match.home_team.name }}</span>
          </div>
          <div class="score" *ngIf="match.home_score != null; else scheduled">
            <span class="home-score">{{ match.home_score }}</span>
            <span class="separator">-</span>
            <span class="away-score">{{ match.away_score }}</span>
          </div>
          <ng-template #scheduled>
            <div class="date">{{ match.date | date:'dd/MM' }}</div>
          </ng-template>
          <div class="team away">
            <span>{{ match.away_team.short_name || match.away_team.name }}</span>
            <img *ngIf="match.away_team.logo_url" [src]="match.away_team.logo_url" class="team-logo" />
          </div>
        </div>
        <div class="match-info">
          <span *ngIf="match.stage">{{ match.stage }}</span>
          <span>{{ match.date | date:'dd/MM/yyyy HH:mm' }}</span>
        </div>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .match-card { margin: 0.5rem 0; cursor: pointer; }
    .match-teams { display: flex; align-items: center; justify-content: space-between; }
    .team { display: flex; align-items: center; gap: 0.5rem; }
    .team-logo { width: 24px; height: 24px; }
    .score { display: flex; align-items: center; gap: 0.5rem; font-size: 1.5rem; font-weight: bold; }
    .match-info { display: flex; justify-content: space-between; margin-top: 0.5rem; font-size: 0.8rem; color: gray; }
  `],
})
export class MatchCardComponent {
  @Input() match: Match | null = null;
}
