import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  standalone: false,
  selector: 'app-register',
  template: `
    <div class="register-container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>Crear Cuenta</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <form (ngSubmit)="onSubmit()" #form="ngForm">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Email</mat-label>
              <input matInput type="email" [(ngModel)]="email" name="email" required email />
            </mat-form-field>
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Contrasena</mat-label>
              <input matInput type="password" [(ngModel)]="password" name="password" required minlength="8" />
            </mat-form-field>
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Confirmar contrasena</mat-label>
              <input matInput type="password" [(ngModel)]="password2" name="password2" required />
            </mat-form-field>
            <button mat-raised-button color="primary" type="submit" class="full-width"
                    [disabled]="loading || password !== password2">
              {{ loading ? 'Creando...' : 'Crear cuenta' }}
            </button>
          </form>
        </mat-card-content>
        <mat-card-actions>
          <button mat-button routerLink="/auth/login">Ya tengo cuenta</button>
        </mat-card-actions>
      </mat-card>
      <div *ngIf="error" class="error-msg">{{ error }}</div>
      <div *ngIf="success" class="success-msg">Cuenta creada exitosamente. Puedes iniciar sesion.</div>
    </div>
  `,
  styles: [`
    .register-container { max-width: 400px; margin: 4rem auto; padding: 1rem; }
    .full-width { width: 100%; margin-bottom: 1rem; }
    .error-msg { color: red; text-align: center; margin-top: 1rem; }
    .success-msg { color: green; text-align: center; margin-top: 1rem; }
  `],
})
export class RegisterComponent {
  email = '';
  password = '';
  password2 = '';
  loading = false;
  error = '';
  success = false;

  constructor(private auth: AuthService, private router: Router) {}

  onSubmit(): void {
    if (this.password !== this.password2) {
      this.error = 'Las contrasenas no coinciden';
      return;
    }
    this.loading = true;
    this.error = '';
    this.auth.register(this.email, this.password).subscribe({
      next: () => {
        this.loading = false;
        this.success = true;
        setTimeout(() => this.router.navigate(['/auth/login']), 2000);
      },
      error: (err) => {
        this.loading = false;
        this.error = err.message || 'Error al crear cuenta';
      },
    });
  }
}
