import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../shared/material.module';
import { SharedModule } from '../../shared/shared.module';
import { MatchesRoutingModule } from './matches-routing.module';
import { MatchListComponent } from './match-list/match-list.component';
import { MatchDetailComponent } from './match-detail/match-detail.component';

@NgModule({
  declarations: [MatchListComponent, MatchDetailComponent],
  imports: [CommonModule, MaterialModule, SharedModule, MatchesRoutingModule],
})
export class MatchesModule {}
