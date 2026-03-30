import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api.config';

export interface Customer {
  id?: number;
  name: string;
  email: string;
  passwordHash?: string; // matches backend column
  contact: number;
  address: string;
  city?: string;
  createdAt?: string;
}

@Injectable({ providedIn: 'root' })
export class CustomerService {
  private baseUrl = `${API_BASE_URL}/customers`;

  constructor(private http: HttpClient) {}

  register(customer: Customer): Observable<Customer> {
    return this.http.post<Customer>(`${this.baseUrl}/register`, customer);
  }

  login(email: string, password: string): Observable<Customer> {
    return this.http.post<Customer>(`${this.baseUrl}/login`, { email, password });
  }

  getById(id: number): Observable<Customer> {
    return this.http.get<Customer>(`${this.baseUrl}/${id}`);
  }

  getAll(): Observable<Customer[]> {
    return this.http.get<Customer[]>(this.baseUrl);
  }
}
