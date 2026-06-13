export interface User {
  id: string;
  email: string;
  is_mfa_enabled: boolean;
  last_login: string | null;
  created_at: string;
}

export interface LoginResponse {
  mfa_required: boolean;
  access?: string;
  refresh?: string;
  user?: User;
  mfa_methods?: string[];
  session_token?: string;
}

export interface MFASetupTOTPResponse {
  secret: string;
  qr_code: string;
  uri: string;
}
