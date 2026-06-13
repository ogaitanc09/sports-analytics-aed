import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {
        let message = 'Error inesperado';
        if (error.error?.error) {
          message = error.error.error;
        } else if (error.error?.detail) {
          message = error.error.detail;
        } else if (error.message) {
          message = error.message;
        }
        console.error(`[HTTP Error] ${error.status}: ${message}`);
        return throwError(() => ({ status: error.status, message }));
      }),
    );
  }
}
