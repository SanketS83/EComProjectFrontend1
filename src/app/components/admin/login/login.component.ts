import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule,RouterLink],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  username = '';
  passwordHash = '';
  message = '';
  loading = false;

  private apiUrl = 'http://localhost:8080/api/admin/login';

  constructor(private http: HttpClient, private router: Router) {}

  login() {
    this.loading = true;
    this.message = '';

    this.http.post(this.apiUrl, {
      username: this.username,
      passwordHash: this.passwordHash
    }).subscribe({
      next: (res: any) => {
        this.loading = false;
        // Save admin info locally for session tracking
        localStorage.setItem('admin', JSON.stringify(res));
        this.router.navigate(['/admin/dashboard']);
      },
      error: (err) => {
        this.loading = false;
        this.message = 'Invalid username or password!';
        console.error('Login failed', err);
      }
    });
  }
}
