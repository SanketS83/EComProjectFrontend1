import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api.config';

export interface Payment {
  orderId: number;
  paymentDate: string;
  paymentMethod: string;
  gstPercent: number;
  discountPercent: number;
  totalAmount: number;
  netAmount: number;
  transactionRef: string;
}

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private baseUrl = `${API_BASE_URL}/payments`;

  constructor(private http: HttpClient) { }

  makePayment(payment: Payment): Observable<Payment> {
    return this.http.post<Payment>(this.baseUrl, payment);
  }

  confirmPayment(sessionId: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/confirm?sessionId=${sessionId}`);
  }

  getAll(): Observable<Payment[]> {
    return this.http.get<Payment[]>(this.baseUrl);
  }

  createStripeSession(orderId: number) {
  return this.http.post<any>(`${this.baseUrl}/create-session/${orderId}`, {});
}
}
