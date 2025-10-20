import { Injectable } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpErrorResponse
} from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { Router } from '@angular/router';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private router: Router) { }
  intercept(req: HttpRequest<any>, next: HttpHandler) {
    const token = sessionStorage.getItem('token');
    console.log("here token dans intercept", token);

    const authReq = token
      ? req.clone({
        headers: req.headers.set('Authorization', `Bearer ${token.trim()}`) //.trim() pr enlever les espaces autour du token
      }): req;

    return next.handle(authReq).pipe(
      catchError((error: HttpErrorResponse) => {
        console.log("Here error", error);
        if (error.status == 401) {
          this.router.navigate(['/login'])
        } else if (error.status == 403) {
          this.router.navigate(['/accessDenied'])

        }
        return throwError(() => error);
      })
    );
  }
}