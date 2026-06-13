import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { MfaService } from '../services/mfa.service';

@Injectable({ providedIn: 'root' })
export class MfaGuard implements CanActivate {
  constructor(private mfa: MfaService, private router: Router) {}

  canActivate(): boolean | UrlTree {
    if (this.mfa.isMfaEnabled) {
      return true;
    }
    return this.router.parseUrl('/auth/mfa-setup');
  }
}
