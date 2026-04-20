import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api.config';

export interface Enquiry {
  name: string;
  email: string;
  mobileNo: number;
  subject: string;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class EnquiryService {
  private baseUrl = `${API_BASE_URL}/enquiries`;

  constructor(private http: HttpClient) {}

  submit(enquiry: Enquiry): Observable<Enquiry> {
    return this.http.post<Enquiry>(this.baseUrl, enquiry);
  }

  getAll(): Observable<Enquiry[]> {
    return this.http.get<Enquiry[]>(this.baseUrl);
  }
}
