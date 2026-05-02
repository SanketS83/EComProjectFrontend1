import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of, Subject } from 'rxjs';
import { map } from 'rxjs/operators';
import { API_BASE_URL } from './api.config';
import { AuthService } from './auth.service';
import { Product } from './product.service';

export interface CartItem {
  id?: number;
  product: Product;
  quantity: number;
  addedAt?: string;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private baseUrl = `${API_BASE_URL}/cart`;


private cartBounce = new Subject<void>();
cartBounce$ = this.cartBounce.asObservable();

triggerBounce() {
  this.cartBounce.next();
}

  constructor(private http: HttpClient, private authService: AuthService) {}

  addToCart(product: Product, qty: number = 1): Observable<CartItem> {
    const customer = this.authService.getLoggedInCustomer();
    if (!customer?.id) throw new Error('You must login first!');
    return this.http.post<CartItem>(
      `${this.baseUrl}?productId=${product.id}&qty=${qty}&customerId=${customer.id}`, {}
    );
  }

  getCart(): Observable<CartItem[]> {
    const customer = this.authService.getLoggedInCustomer();
    if (!customer?.id) return of([]);
    return this.http.get<CartItem[]>(`${this.baseUrl}/customer/${customer.id}`);
  }

  updateCartItem(item: CartItem): Observable<CartItem> {
    if (!item.id) return of(item);
    return this.http.put<CartItem>(`${this.baseUrl}/${item.id}`, { quantity: item.quantity });
  }

  removeFromCart(cartItemId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${cartItemId}`);
  }

  clearCart(): Observable<void> {
    const customer = this.authService.getLoggedInCustomer();
    if (!customer?.id) return of();
    return this.http.delete<void>(`${this.baseUrl}/clear/customer/${customer.id}`);
  }

  getTotal(items?: CartItem[]): number {
    if (!items) return 0;
    return items.reduce((sum, it) => sum + (it.product?.price ?? 0) * (it.quantity ?? 0), 0);
  }

  getCartWithTotal(): Observable<{ items: CartItem[]; total: number }> {
    return this.getCart().pipe(map(items => ({ items, total: this.getTotal(items) })));
  }
}
