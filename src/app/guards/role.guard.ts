import { Injectable } from '@angular/core';
import {
  CanActivate,
  ActivatedRouteSnapshot,
  Router
} from '@angular/router';
import { jwtDecode } from 'jwt-decode';


@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate {

  constructor(private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const token = sessionStorage.getItem('token');
    if (!token) {
      this.router.navigate(['/login']);
      return false;
    }

    try {
      const decoded: any = jwtDecode(token);
      const userRole = decoded.role;  // adapte selon le role dans le token
      const expectedRoles = route.data['roles'] as Array<string>;

      if (!expectedRoles.includes(userRole)) {
        this.router.navigate(['/deniedAccess']);
        return false;
      }

      return true;

    } catch (error) {
      // token invalide ou non décodable
      this.router.navigate(['/login']);
      return false;
    }
  }
}
