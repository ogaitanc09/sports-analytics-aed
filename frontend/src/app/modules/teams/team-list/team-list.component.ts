import { Component, OnInit } from '@angular/core';
import { SportsService } from '../../../core/services/sports.service';
import { Team } from '../../../core/models/team.model';

@Component({
  standalone: false,
  selector: 'app-team-list',
  template: `
    <div class="container">
      <h1>Equipos</h1>
      <mat-form-field appearance="outline" class="search-field">
        <mat-label>Buscar equipo</mat-label>
        <input matInput (input)="search($event)" placeholder="Nombre del equipo" />
      </mat-form-field>
      <div class="team-grid">
        <mat-card *ngFor="let team of teams" class="team-card" [routerLink]="['/teams', team.id]">
          <mat-card-header>
            <img mat-card-avatar *ngIf="team.logo_url" [src]="team.logo_url" />
            <mat-card-title>{{ team.name }}</mat-card-title>
            <mat-card-subtitle>{{ team.country }}</mat-card-subtitle>
          </mat-card-header>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .container { padding: 2rem; }
    .search-field { width: 100%; max-width: 400px; margin-bottom: 1rem; }
    .team-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1rem; }
    .team-card { cursor: pointer; }
  `],
})
export class TeamListComponent implements OnInit {
  teams: Team[] = [];

  constructor(private sports: SportsService) {}

  ngOnInit(): void {
    this.sports.getTeams().subscribe(res => this.teams = res.results || res);
  }

  search(event: Event): void {
    const q = (event.target as HTMLInputElement).value;
    this.sports.getTeams(q).subscribe(res => this.teams = res.results || res);
  }
}
