import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { Customer } from '../../../services/customer.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './register.component.html',
})
export class RegisterComponent {
  customer: Customer = {
    name: '',
    email: '',
    contact: 0,
    address: '',
    city: ''
  };

  password: string = ''; // frontend password field
  error = '';

  constructor(private auth: AuthService, private router: Router) {}

  async register() {
    this.error = '';

    // map password to passwordHash for backend
    const payload: Customer = {
      ...this.customer,
      passwordHash: this.password
    };

    try {
      await this.auth.register(payload);
      alert('Registration successful!');
      this.router.navigate(['/']); // redirect to homepage
    } catch (err: any) {
      this.error = err.error || err.message || 'Registration failed';
    }
  }
}
