import { Injectable } from '@angular/core';
import { Customer, CustomerService } from './customer.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  
  private storageKey = 'loggedInCustomer';

  constructor(private customerService: CustomerService) {}

  async login(email: string, password: string): Promise<Customer> {
    const user = await this.customerService.login(email, password).toPromise();
    if (!user) throw new Error('Invalid email or password');
    localStorage.setItem(this.storageKey, JSON.stringify(user));
    return user;
  }

  async register(customer: Customer): Promise<Customer> {
    const user = await this.customerService.register(customer).toPromise();
    if (!user) throw new Error('Registration failed');
    localStorage.setItem(this.storageKey, JSON.stringify(user));
    return user;
  }

  logout(): void {
    localStorage.removeItem(this.storageKey);
  }

  getLoggedInCustomer(): Customer | null {
    const stored = localStorage.getItem(this.storageKey);
    return stored ? JSON.parse(stored) : null;
  }

  isLoggedIn(): boolean {
    return !!this.getLoggedInCustomer();
  }
}
