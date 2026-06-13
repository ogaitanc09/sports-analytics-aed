import { Component, Input } from '@angular/core';

@Component({
  standalone: false,
  selector: 'app-loading-spinner',
  template: `
    <div class="spinner-container" *ngIf="loading">
      <mat-spinner diameter="40"></mat-spinner>
      <p *ngIf="message">{{ message }}</p>
    </div>
  `,
  styles: ['.spinner-container { display: flex; flex-direction: column; align-items: center; padding: 2rem; }'],
})
export class LoadingSpinnerComponent {
  @Input() loading = false;
  @Input() message = '';
}
