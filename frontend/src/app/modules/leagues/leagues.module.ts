import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../shared/material.module';
import { SharedModule } from '../../shared/shared.module';
import { LeaguesRoutingModule } from './leagues-routing.module';
import { LeagueListComponent } from './league-list/league-list.component';
import { LeagueDetailComponent } from './league-detail/league-detail.component';

@NgModule({
  declarations: [LeagueListComponent, LeagueDetailComponent],
  imports: [CommonModule, MaterialModule, SharedModule, LeaguesRoutingModule],
})
export class LeaguesModule {}
