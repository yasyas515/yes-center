import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { CartItem } from '../models/cart-item.model';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class CartService {
  private itemsSubject = new BehaviorSubject<CartItem[]>([]);
  items$ = this.itemsSubject.asObservable(); //asObservable() transforme le BehaviorSubject en Observable
  //  classique pour le rendre lecture
  cartUrl: string = 'http://localhost:3002/cart';
  constructor(private http: HttpClient) {
    // constructor s’exécute une seule fois quand le service est injecté pour la première fois.
    // Charger le panier depuis le localStorage au démarrage
    const saved = localStorage.getItem('cart');
    if (saved) {
      this.itemsSubject.next(JSON.parse(saved));
    }
  }

  addToCart(item: CartItem) {
    // Récupérer les items actuels et ajouter le nouveau
    const currentItems = this.itemsSubject.value || [];
    const newItems = [...currentItems, item];

    // Mettre à jour le BehaviorSubject
    this.itemsSubject.next(newItems);

    // Sauvegarder dans le localStorage
    localStorage.setItem('cart', JSON.stringify(newItems));


  }

  removeFromCart(index: number) {
    const items = [...this.itemsSubject.value];
    items.splice(index, 1);
    this.itemsSubject.next(items);
    localStorage.setItem('cart', JSON.stringify(items));

  }

  clearCart() {
    this.itemsSubject.next([]);
    localStorage.removeItem('cart');

  }

  getItems(): CartItem[] {
    return this.itemsSubject.value;
  }

  // Sauvegarder le panier dans DB
  saveCartToServer(userId: string) {
    const items = this.itemsSubject.value;
    return this.http.post(this.cartUrl, { userId, items });
  }

  // Charger le panier depuis DB
  loadCartFromServer(userId: string) {
    return this.http.get(`${this.cartUrl}/${userId}`);
  }
}
