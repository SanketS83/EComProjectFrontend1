import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api.config';
import { CartItem } from './cart.service';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private baseUrl = `${API_BASE_URL}/orders`;

  constructor(private http: HttpClient, private authService: AuthService) { }

  placeOrder(
    cartItems: CartItem[],
    shipping: {
      name: string;
      address: string;
      city: string;
      pinCode: string;
      contact: string;
    },
    discountPercent = 0,
    gstPercent = 0
  ): Observable<any> {
    const customer = this.authService.getLoggedInCustomer();
    if (!customer?.id) throw new Error('You must login first!');

    const items = cartItems.map(i => ({
      productId: i.product.id,
      quantity: i.quantity
    }));

    const orderRequest = {
      customerId: customer.id,
      shipping,
      items,
      discountPercent,
      gstPercent
    };

    return this.http.post(`${this.baseUrl}`, orderRequest);
  }

  getById(id: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/${id}`);
  }

  getAll(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}`);
  }

  updateStatus(orderId: number, status: string): Observable<any> {
    return this.http.put(
      `${this.baseUrl}/${orderId}/status?status=${status}`,
      {}
    );
  }

  getMyOrders(customerId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/${customerId}/customer`);
  }

  retryPayment(orderId: number) {
  return this.http.post(`${this.baseUrl}/${orderId}/retry-payment`, {});
}

  cancelOrder(id: number) {
    return this.http.put(`${this.baseUrl}/${id}/cancel`, {});
  }
  getDashboard() {
    return this.http.get<any[]>(`${this.baseUrl}/dashboard`);
  }
}
