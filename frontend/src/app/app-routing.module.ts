import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';

const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./modules/dashboard/dashboard.module').then(m => m.DashboardModule),
    canActivate: [AuthGuard],
  },
  {
    path: 'auth',
    loadChildren: () => import('./modules/auth/auth.module').then(m => m.AuthModule),
  },
  {
    path: 'teams',
    loadChildren: () => import('./modules/teams/teams.module').then(m => m.TeamsModule),
    canActivate: [AuthGuard],
  },
  {
    path: 'matches',
    loadChildren: () => import('./modules/matches/matches.module').then(m => m.MatchesModule),
    canActivate: [AuthGuard],
  },
  {
    path: 'leagues',
    loadChildren: () => import('./modules/leagues/leagues.module').then(m => m.LeaguesModule),
    canActivate: [AuthGuard],
  },
  {
    path: 'h2h',
    loadChildren: () => import('./modules/h2h/h2h.module').then(m => m.H2HModule),
    canActivate: [AuthGuard],
  },
  {
    path: 'analytics',
    loadChildren: () => import('./modules/analytics/analytics.module').then(m => m.AnalyticsModule),
    canActivate: [AuthGuard],
  },
  { path: '**', redirectTo: '' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
