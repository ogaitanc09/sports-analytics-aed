import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MaterialModule } from '../../shared/material.module';
import { AuthRoutingModule } from './auth-routing.module';
import { LoginComponent } from './login/login.component';
import { RegisterComponent } from './register/register.component';
import { MfaVerifyComponent } from './mfa-verify/mfa-verify.component';
import { MfaSetupComponent } from './mfa-setup/mfa-setup.component';
import { SharedModule } from '../../shared/shared.module';

@NgModule({
  declarations: [LoginComponent, RegisterComponent, MfaVerifyComponent, MfaSetupComponent],
  imports: [CommonModule, FormsModule, MaterialModule, AuthRoutingModule, SharedModule],
})
export class AuthModule {}
