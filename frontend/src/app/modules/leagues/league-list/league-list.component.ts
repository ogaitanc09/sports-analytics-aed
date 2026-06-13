import { Component, OnInit } from '@angular/core';
import { SportsService } from '../../../core/services/sports.service';
import { League } from '../../../core/models/league.model';

@Component({
  standalone: false,
  selector: 'app-league-list',
  template: `
    <div class="container">
      <h1>Ligas</h1>
      <div class="league-grid">
        <mat-card *ngFor="let league of leagues" class="league-card" [routerLink]="['/leagues', league.id]">
          <mat-card-header>
            <img mat-card-avatar *ngIf="league.logo_url" [src]="league.logo_url" />
            <mat-card-title>{{ league.name }}</mat-card-title>
            <mat-card-subtitle>{{ league.country }} - {{ league.season }}</mat-card-subtitle>
          </mat-card-header>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .container { padding: 2rem; }
    .league-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1rem; }
    .league-card { cursor: pointer; }
  `],
})
export class LeagueListComponent implements OnInit {
  leagues: League[] = [];

  constructor(private sports: SportsService) {}

  ngOnInit(): void {
    this.sports.getLeagues().subscribe(res => this.leagues = res.results || res);
  }
}
