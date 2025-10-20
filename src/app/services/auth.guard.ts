import { Injectable } from '@angular/core';
import {
  CanActivate,
  Router

} from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {

  constructor(private router: Router) { }

  canActivate() {
    const token = sessionStorage.getItem('token');

    if (token) {
      return true;
    } else {
      return this.router.navigate(['/login']);
    }
  }
} 