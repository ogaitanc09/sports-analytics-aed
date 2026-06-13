import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MaterialModule } from '../../shared/material.module';
import { H2HRoutingModule } from './h2h-routing.module';
import { H2HComponent } from './h2h.component';

@NgModule({
  declarations: [H2HComponent],
  imports: [CommonModule, FormsModule, MaterialModule, H2HRoutingModule],
})
export class H2HModule {}
