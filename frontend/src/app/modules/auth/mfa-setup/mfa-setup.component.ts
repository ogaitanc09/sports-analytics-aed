import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  standalone: false,
  selector: 'app-mfa-setup',
  template: `
    <div class="setup-container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>Configurar Autenticacion de Dos Factores</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <mat-tab-group>
            <mat-tab label="Google Authenticator (TOTP)">
              <div class="tab-content" *ngIf="totpSecret; else totpLoading">
                <p>Escanea el codigo QR con Google Authenticator o ingresa la clave manualmente:</p>
                <div class="qr-container">
                  <img [src]="qrCode" alt="TOTP QR Code" />
                </div>
                <p class="secret-key">Clave: <strong>{{ totpSecret }}</strong></p>
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Codigo de verificacion</mat-label>
                  <input matInput [(ngModel)]="totpCode" maxlength="6" placeholder="000000" />
                </mat-form-field>
                <button mat-raised-button color="primary" (click)="confirmTOTP()"
                        [disabled]="totpCode.length !== 6">
                  Confirmar
                </button>
              </div>
              <ng-template #totpLoading>
                <app-loading-spinner [loading]="true" message="Generando QR..."></app-loading-spinner>
              </ng-template>
            </mat-tab>
            <mat-tab label="Correo Electronico">
              <div class="tab-content">
                <p>Recibiras un codigo de verificacion en tu correo cada vez que inicies sesion.</p>
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Email (opcional, por defecto el registrado)</mat-label>
                  <input matInput type="email" [(ngModel)]="mfaEmail" />
                </mat-form-field>
                <button mat-raised-button color="primary" (click)="setupEmail()">Activar MFA por correo</button>
              </div>
            </mat-tab>
            <mat-tab label="Codigos de Recuperacion">
              <div class="tab-content">
                <p *ngIf="!recoveryCodes">Estos codigos se generan al activar MFA</p>
                <div *ngIf="recoveryCodes">
                  <p>Guarda estos codigos en un lugar seguro. Cada uno solo puede usarse una vez.</p>
                  <mat-list>
                    <mat-list-item *ngFor="let code of recoveryCodes">
                      <code>{{ code }}</code>
                    </mat-list-item>
                  </mat-list>
                  <button mat-raised-button color="primary" (click)="getRecoveryCodes()">Regenerar codigos</button>
                </div>
              </div>
            </mat-tab>
          </mat-tab-group>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .setup-container { max-width: 600px; margin: 2rem auto; padding: 1rem; }
    .tab-content { padding: 1.5rem; text-align: center; }
    .qr-container { margin: 1rem auto; }
    .qr-container img { max-width: 200px; }
    .secret-key { font-size: 0.9rem; word-break: break-all; }
    .full-width { width: 100%; margin-top: 1rem; }
  `],
})
export class MfaSetupComponent implements OnInit {
  totpSecret = '';
  qrCode = '';
  totpCode = '';
  mfaEmail = '';
  recoveryCodes: string[] | null = null;

  constructor(private auth: AuthService) {}

  ngOnInit(): void {
    this.loadTOTPSetup();
  }

  loadTOTPSetup(): void {
    this.auth.mfaSetupTOTP().subscribe({
      next: (res) => {
        this.totpSecret = res.secret;
        this.qrCode = res.qr_code;
      },
    });
  }

  confirmTOTP(): void {
    this.auth.mfaConfirmTOTP(this.totpSecret, this.totpCode).subscribe({
      next: () => {
        alert('MFA TOTP activado exitosamente');
        this.getRecoveryCodes();
      },
      error: (err) => alert(err.message || 'Error al confirmar'),
    });
  }

  setupEmail(): void {
    this.auth.mfaSetupEmail(this.mfaEmail || undefined).subscribe({
      next: () => {
        alert('MFA por correo activado');
        this.getRecoveryCodes();
      },
      error: (err) => alert(err.message || 'Error al activar'),
    });
  }

  getRecoveryCodes(): void {
    this.auth.getRecoveryCodes().subscribe({
      next: (res) => { this.recoveryCodes = res.codes; },
    });
  }
}
