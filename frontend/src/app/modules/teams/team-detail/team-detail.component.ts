import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { SportsService } from '../../../core/services/sports.service';
import { AnalyticsService } from '../../../core/services/analytics.service';
import { Team } from '../../../core/models/team.model';
import { Match } from '../../../core/models/match.model';
import { TeamFormEntry, TeamAverages } from '../../../core/models/analytics.model';

@Component({
  standalone: false,
  selector: 'app-team-detail',
  template: `
    <div class="container" *ngIf="team">
      <h1>{{ team.name }}</h1>
      <p>{{ team.country }}</p>

      <mat-tab-group>
        <mat-tab label="Racha">
          <div class="form-indicator">
            <span *ngFor="let f of form" class="form-badge {{ f.result }}">
              {{ f.result === 'W' ? 'G' : f.result === 'D' ? 'E' : 'P' }}
            </span>
          </div>
        </mat-tab>
        <mat-tab label="Promedios">
          <mat-card *ngIf="averages">
            <mat-card-content>
              <p><strong>Casa:</strong> GF {{ averages.home.avg_goals_for }} | GC {{ averages.home.avg_goals_against }}</p>
              <p><strong>Visita:</strong> GF {{ averages.away.avg_goals_for }} | GC {{ averages.away.avg_goals_against }}</p>
              <p><strong>General:</strong> GF {{ averages.overall.avg_goals_for }} | GC {{ averages.overall.avg_goals_against }}</p>
            </mat-card-content>
          </mat-card>
        </mat-tab>
        <mat-tab label="Partidos">
          <app-match-card *ngFor="let m of matches" [match]="m"></app-match-card>
        </mat-tab>
      </mat-tab-group>
    </div>
  `,
  styles: [`
    .container { padding: 2rem; }
    .form-indicator { display: flex; gap: 0.5rem; margin: 1rem 0; }
    .form-badge { width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; }
    .W { background: #4caf50; color: white; }
    .D { background: #ff9800; color: white; }
    .L { background: #f44336; color: white; }
  `],
})
export class TeamDetailComponent implements OnInit {
  team: Team | null = null;
  form: TeamFormEntry[] = [];
  averages: TeamAverages | null = null;
  matches: Match[] = [];

  constructor(
    private route: ActivatedRoute,
    private sports: SportsService,
    private analytics: AnalyticsService,
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.params['id'];
    this.sports.getTeam(id).subscribe(t => this.team = t);
    this.analytics.getTeamForm(id).subscribe(res => this.form = res.form);
    this.analytics.getTeamAverages(id).subscribe(res => this.averages = res as any);
    this.sports.getTeamMatches(id).subscribe(res => this.matches = res.results || res);
  }
}
