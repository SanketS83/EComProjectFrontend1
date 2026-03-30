import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api.config';

export interface Feedback {
  name: string;
  email: string;
  mobileNo: number;
  productQuality: string;
  productPrice: string;
  orderProcess: string;
  deliveryService: string;
  suggestion: string;
}

@Injectable({ providedIn: 'root' })
export class FeedbackService {
  private baseUrl = `${API_BASE_URL}/feedback`;

  constructor(private http: HttpClient) {}

  submit(feedback: Feedback): Observable<Feedback> {
    return this.http.post<Feedback>(this.baseUrl, feedback);
  }

  getAll(): Observable<Feedback[]> {
    return this.http.get<Feedback[]>(this.baseUrl);
  }
}
