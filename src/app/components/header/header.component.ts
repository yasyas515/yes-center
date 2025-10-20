import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { jwtDecode } from 'jwt-decode';
import { CartService } from 'src/app/services/cart.service';
import { SearchService } from 'src/app/services/search.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit {
  searchObj!: any;
  showLoginModal = false;
  decoded: any;
  cartItems: any[] = [];
  showCart = false;
  constructor(private router: Router,
    private cartService: CartService,
    private searchSrv: SearchService
  ) { }

  ngOnInit(): void {
   this.cartService.items$.subscribe(items => {
      this.cartItems = items;
    });
  }
  toggleCart() {
    this.showCart = !this.showCart;
  }

  removeFromCart(index: number) {
    this.cartService.removeFromCart(index);
  }

  clearCart() {
    this.cartService.clearCart();
  }
  openLogin() {
    this.showLoginModal = true;
  }

  closeLogin() {
    this.showLoginModal = false;
  }

   Search(event: Event) {
    event.preventDefault();
    console.log("Recherche :", this.searchObj);
    this.searchSrv.updateSearch(this.searchObj);
  }

  isLoggedIn(): boolean {
    let jwt = sessionStorage.getItem("token");
    // token exist into SS so user is connected
    if (jwt) {
      // decoding of jwt (token): {fname: , lname: , role: }
      this.decoded = jwtDecode(jwt);
    }
    return !!jwt;
  }
  logout() {
    sessionStorage.removeItem("token");
    this.router.navigate([""]);
  }

}
