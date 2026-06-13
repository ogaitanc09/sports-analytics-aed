import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  standalone: false,
  selector: 'app-mfa-verify',
  template: `
    <div class="verify-container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>Verificacion de dos factores</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <p>Ingresa el codigo de verificación</p>
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Codigo</mat-label>
            <input matInput [(ngModel)]="code" maxlength="6" placeholder="000000" />
          </mat-form-field>
          <button mat-raised-button color="primary" (click)="verify()" class="full-width"
                  [disabled]="code.length !== 6">
            Verificar
          </button>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: ['.verify-container { max-width: 400px; margin: 4rem auto; padding: 1rem; } .full-width { width: 100%; }'],
})
export class MfaVerifyComponent {
  code = '';
  sessionToken = '';
  method = 'totp';

  constructor(
    private auth: AuthService,
    private route: ActivatedRoute,
    private router: Router,
  ) {
    this.sessionToken = this.route.snapshot.queryParams['token'] || '';
    this.method = this.route.snapshot.queryParams['method'] || 'totp';
  }

  verify(): void {
    this.auth.mfaVerify(this.sessionToken, this.code, this.method).subscribe({
      next: () => this.router.navigate(['/']),
      error: () => alert('Codigo invalido'),
    });
  }
}
