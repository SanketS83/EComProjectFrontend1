import { CommonModule } from '@angular/common';
import { Component, HostListener, OnInit } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-user-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './user-layout.component.html',
  styleUrl: './user-layout.component.css'
})
export class UserLayoutComponent implements OnInit{
currentYear = new Date().getFullYear();

constructor(private router: Router,public auth: AuthService,
  private cartService: CartService
) {}

  ngOnInit(): void {
  
  this.cartService.cartBounce$.subscribe(() => {
    const icon = document.querySelector('.bi-cart3');
    if (icon) {
      icon.classList.add('cart-bounce');
      setTimeout(() => icon.classList.remove('cart-bounce'), 600);
    }
  });
  }



  @HostListener('document:keydown', ['$event'])
  handleShortcut(event: KeyboardEvent) {
    // Ctrl + Alt + A => Go to Admin Login
    if (event.ctrlKey && event.altKey && event.key.toLowerCase() === 'a') {
      this.router.navigate(['/admin/login']);
    }
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/']);
  }
}
