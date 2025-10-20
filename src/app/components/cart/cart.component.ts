import { Component, OnInit } from '@angular/core';
import { CartService } from '../../services/cart.service';
import { CartItem } from '../../models/cart-item.model';
import { Router } from '@angular/router';

@Component({
  selector: 'app-cart',
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.css']
})
export class CartComponent implements OnInit {
  cartItems: CartItem[] = [];
  showCart = false;

  constructor(private cartService: CartService, private router: Router) { }

  ngOnInit(): void {
    this.cartService.items$.subscribe(items => this.cartItems = items); //$: Observable: un flux de données asynchrone
  }

  toggleCart() {
    this.showCart = !this.showCart;
  }

  removeItem(index: number) {
    this.cartService.removeFromCart(index);
  }

  clearCart() {
    this.cartService.clearCart();
  }

  getTotalPrice(): number {
    return this.cartItems
      .map(item => (item.prixTTC || 0) * (item.quantity || 0))
      .reduce((a, b) => a + b, 0);
  }

 devientFacture() {
  this.showCart = false; // fermer le panier
  setTimeout(() => {
    this.router.navigate(['/addFromCart']); // puis naviguer
  }, 0); // délai minimal
}

}
