import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api.config';

export interface ProductSpecification {
  name: string;
  value: string;
}

export interface ProductImage {
  imageUrl: string;
  primary?: boolean;
}

export interface Product {
  id?: number;
  name: string;
  description?: string;
  price: number;
  usedFor?: string;
  stock?: number;
  available?: boolean;
  category?: { id: number; name: string };
  company?: { id: number; name: string };
  images?: ProductImage[];
  specifications?: ProductSpecification[];
}

export interface ProductDTO {
  name: string;
  description?: string;
  price: number;
  usedFor?: string;
  stock?: number;
  available?: boolean;
  categoryId: number;
  companyId: number;
  imageBase64?: string[];
  specifications?: ProductSpecification[];
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private baseUrl = `${API_BASE_URL}/products`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Product[]> {
    return this.http.get<Product[]>(this.baseUrl);
  }

  getById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.baseUrl}/${id}`);
  }

  add(product: ProductDTO): Observable<Product> {
    return this.http.post<Product>(this.baseUrl, product);
  }

  update(id: number, product: ProductDTO): Observable<Product> {
    return this.http.put<Product>(`${this.baseUrl}/${id}`, product);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
