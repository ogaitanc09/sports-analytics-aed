import { Component, OnInit } from '@angular/core';
import { SportsService } from '../../../core/services/sports.service';
import { Match } from '../../../core/models/match.model';

@Component({
  standalone: false,
  selector: 'app-match-list',
  template: `
    <div class="container">
      <h1>Partidos</h1>
      <mat-form-field appearance="outline">
        <mat-label>Liga</mat-label>
        <mat-select (selectionChange)="filterByLeague($event.value)">
          <mat-option value="">Todas</mat-option>
          <mat-option *ngFor="let l of leagues" [value]="l.id">{{ l.name }}</mat-option>
        </mat-select>
      </mat-form-field>
      <div class="matches-list">
        <app-match-card *ngFor="let m of matches" [match]="m"></app-match-card>
      </div>
    </div>
  `,
  styles: ['.container { padding: 2rem; } .matches-list { max-width: 600px; }'],
})
export class MatchListComponent implements OnInit {
  matches: Match[] = [];
  leagues: any[] = [];

  constructor(private sports: SportsService) {}

  ngOnInit(): void {
    this.sports.getMatches().subscribe(res => this.matches = res.results || res);
    this.sports.getLeagues().subscribe(res => this.leagues = res.results || res);
  }

  filterByLeague(leagueId: string): void {
    this.sports.getMatches({ league: leagueId || undefined }).subscribe(res => {
      this.matches = res.results || res;
    });
  }
}
