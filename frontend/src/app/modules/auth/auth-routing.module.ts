import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { RegisterComponent } from './register/register.component';
import { MfaVerifyComponent } from './mfa-verify/mfa-verify.component';
import { MfaSetupComponent } from './mfa-setup/mfa-setup.component';

const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'mfa-verify', component: MfaVerifyComponent },
  { path: 'mfa-setup', component: MfaSetupComponent },
  { path: '', redirectTo: 'login', pathMatch: 'full' },
];

@NgModule({ imports: [RouterModule.forChild(routes)], exports: [RouterModule] })
export class AuthRoutingModule {}
