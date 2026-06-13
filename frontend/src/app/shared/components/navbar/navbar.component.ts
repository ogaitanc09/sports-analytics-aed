import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  standalone: false,
  selector: 'app-navbar',
  template: `
    <mat-toolbar color="primary">
      <span style="cursor:pointer" routerLink="/">Sport Analysis</span>
      <span class="spacer"></span>
      <ng-container *ngIf="auth.user$ | async as user">
        <span>{{ user.email }}</span>
        <button mat-icon-button [matMenuTriggerFor]="menu">
          <mat-icon>account_circle</mat-icon>
        </button>
        <mat-menu #menu="matMenu">
          <button mat-menu-item routerLink="/auth/mfa-setup">Configurar MFA</button>
          <button mat-menu-item (click)="logout()">Cerrar sesion</button>
        </mat-menu>
      </ng-container>
      <button *ngIf="!(auth.user$ | async)" mat-button routerLink="/auth/login">Ingresar</button>
    </mat-toolbar>
  `,
  styles: ['.spacer { flex: 1 1 auto; }'],
})
export class NavbarComponent {
  constructor(public auth: AuthService, private router: Router) {}

  logout(): void {
    this.auth.logout().subscribe(() => this.router.navigate(['/auth/login']));
  }
}
