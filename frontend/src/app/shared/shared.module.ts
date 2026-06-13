import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MaterialModule } from './material.module';
import { NavbarComponent } from './components/navbar/navbar.component';
import { LoadingSpinnerComponent } from './components/loading-spinner/loading-spinner.component';
import { MatchCardComponent } from './components/match-card/match-card.component';
import { FormsModule } from '@angular/forms';

@NgModule({
  declarations: [NavbarComponent, LoadingSpinnerComponent, MatchCardComponent],
  imports: [CommonModule, RouterModule, MaterialModule, FormsModule],
  exports: [
    NavbarComponent, LoadingSpinnerComponent, MatchCardComponent,
    MaterialModule,
  ],
})
export class SharedModule {}
