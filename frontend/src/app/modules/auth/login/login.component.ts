import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  standalone: false,
  selector: 'app-login',
  template: `
    <div class="login-container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>Iniciar Sesion</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <form (ngSubmit)="onSubmit()" #form="ngForm" *ngIf="!mfaRequired">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Email</mat-label>
              <input matInput type="email" [(ngModel)]="email" name="email" required email />
            </mat-form-field>
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Contrasena</mat-label>
              <input matInput type="password" [(ngModel)]="password" name="password" required />
            </mat-form-field>
            <button mat-raised-button color="primary" type="submit" class="full-width"
                    [disabled]="loading">
              {{ loading ? 'Ingresando...' : 'Ingresar' }}
            </button>
          </form>
          <div *ngIf="mfaRequired" class="mfa-section">
            <p>Se requiere autenticacion de dos factores</p>
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Codigo {{ selectedMethod === 'email' ? 'enviado por correo' : 'de autenticador' }}</mat-label>
              <input matInput [(ngModel)]="mfaCode" name="mfaCode" maxlength="6" />
            </mat-form-field>
            <div class="mfa-actions">
              <button mat-raised-button color="primary" (click)="verifyMFA()"
                      [disabled]="loading">{{ loading ? 'Verificando...' : 'Verificar' }}</button>
              <button mat-button *ngIf="selectedMethod === 'email'" (click)="resendCode()">Reenviar codigo</button>
            </div>
          </div>
        </mat-card-content>
        <mat-card-actions>
          <button mat-button routerLink="/auth/register">Crear cuenta</button>
        </mat-card-actions>
      </mat-card>
      <div *ngIf="error" class="error-msg">{{ error }}</div>
    </div>
  `,
  styles: [`
    .login-container { max-width: 400px; margin: 4rem auto; padding: 1rem; }
    .full-width { width: 100%; margin-bottom: 1rem; }
    .error-msg { color: red; text-align: center; margin-top: 1rem; }
    .mfa-section { text-align: center; }
    .mfa-actions { display: flex; gap: 1rem; justify-content: center; }
  `],
})
export class LoginComponent {
  email = '';
  password = '';
  mfaCode = '';
  loading = false;
  error = '';
  mfaRequired = false;
  sessionToken = '';
  selectedMethod = 'totp';

  constructor(private auth: AuthService, private router: Router) {}

  onSubmit(): void {
    this.loading = true;
    this.error = '';
    this.auth.login(this.email, this.password).subscribe({
      next: (res) => {
        this.loading = false;
        if (!res.mfa_required) {
          this.router.navigate(['/']);
        } else {
          this.mfaRequired = true;
          this.sessionToken = res.session_token!;
          this.selectedMethod = res.mfa_methods?.includes('totp') ? 'totp' : 'email';
          if (this.selectedMethod === 'email') {
            this.resendCode();
          }
        }
      },
      error: (err) => {
        this.loading = false;
        this.error = err.message || 'Error al iniciar sesion';
      },
    });
  }

  verifyMFA(): void {
    this.loading = true;
    this.auth.mfaVerify(this.sessionToken, this.mfaCode, this.selectedMethod).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/']);
      },
      error: (err) => {
        this.loading = false;
        this.error = err.message || 'Codigo invalido';
      },
    });
  }

  resendCode(): void {
    this.auth.mfaSendCode(this.sessionToken).subscribe();
  }
}
