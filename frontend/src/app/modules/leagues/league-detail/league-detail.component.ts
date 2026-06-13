import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { SportsService } from '../../../core/services/sports.service';
import { League } from '../../../core/models/league.model';
import { Match } from '../../../core/models/match.model';

@Component({
  standalone: false,
  selector: 'app-league-detail',
  template: `
    <div class="container" *ngIf="league">
      <h1>{{ league.name }}</h1>
      <p>{{ league.country }} - Temporada {{ league.season }}</p>
      <app-match-card *ngFor="let m of matches" [match]="m"></app-match-card>
    </div>
  `,
  styles: ['.container { padding: 2rem; max-width: 600px; }'],
})
export class LeagueDetailComponent implements OnInit {
  league: League | null = null;
  matches: Match[] = [];

  constructor(
    private route: ActivatedRoute,
    private sports: SportsService,
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.params['id'];
    this.sports.getLeague(id).subscribe(l => this.league = l);
    this.sports.getLeagueMatches(id).subscribe(res => this.matches = res.results || res);
  }
}
