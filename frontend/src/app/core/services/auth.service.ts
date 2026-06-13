import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { User, LoginResponse, MFASetupTOTPResponse } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = `${environment.apiUrl}/auth`;
  private userSubject = new BehaviorSubject<User | null>(null);
  user$ = this.userSubject.asObservable();

  constructor(private http: HttpClient) {
    const stored = localStorage.getItem('user');
    if (stored) {
      this.userSubject.next(JSON.parse(stored));
    }
  }

  register(email: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/register/`, { email, password, password2: password });
  }

  login(email: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login/`, { email, password });
  }

  mfaVerify(sessionToken: string, code: string, method: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/mfa/verify/`, {
      session_token: sessionToken, code, method,
    }).pipe(tap(res => this.handleAuthResponse(res)));
  }

  mfaSendCode(sessionToken: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/mfa/send-code/`, { session_token: sessionToken });
  }

  mfaSetupEmail(email?: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/mfa/setup/email/`, { email });
  }

  mfaSetupTOTP(): Observable<MFASetupTOTPResponse> {
    return this.http.get<MFASetupTOTPResponse>(`${this.apiUrl}/mfa/setup/totp/`);
  }

  mfaConfirmTOTP(secret: string, code: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/mfa/setup/totp/confirm/`, { secret, code });
  }

  getRecoveryCodes(): Observable<any> {
    return this.http.get(`${this.apiUrl}/mfa/recovery-codes/`);
  }

  useRecoveryCode(code: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/mfa/recovery/use/`, { code });
  }

  trustDevice(deviceName: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/trust-device/`, { device_name: deviceName });
  }

  refreshToken(refresh: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/refresh/`, { refresh });
  }

  logout(refresh?: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/logout/`, { refresh }).pipe(tap(() => this.clearAuth()));
  }

  getMe(): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/me/`);
  }

  private handleAuthResponse(res: LoginResponse): void {
    if (res.access && res.refresh && res.user) {
      localStorage.setItem('access_token', res.access);
      localStorage.setItem('refresh_token', res.refresh);
      localStorage.setItem('user', JSON.stringify(res.user));
      this.userSubject.next(res.user);
    }
  }

  clearAuth(): void {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    this.userSubject.next(null);
  }

  getAccessToken(): string | null {
    return localStorage.getItem('access_token');
  }

  getRefreshToken(): string | null {
    return localStorage.getItem('refresh_token');
  }

  isLoggedIn(): boolean {
    return !!this.getAccessToken();
  }
}
