import { Injectable } from '@angular/core';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class MfaService {
  constructor(private auth: AuthService) {}

  get isMfaEnabled(): boolean {
    return this.auth.user$.value?.is_mfa_enabled ?? false;
  }
}
