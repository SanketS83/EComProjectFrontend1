import { Component, OnInit } from '@angular/core';
import { CartService, CartItem } from '../../../services/cart.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-cart',
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
})
export class CartComponent implements OnInit {
  cartItems: CartItem[] = [];
  total: number = 0;
  loading = true;
  errorMessage = '';
  private orderApiUrl = 'http://localhost:8080/api/orders';

  // 🏠 Shipping info form
  shipping = {
    name: '',
    address: '',
    city: '',
    pinCode: '',
    contact: ''
  };

  constructor(
    private cartService: CartService,
    private authService: AuthService,
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (!this.authService.isLoggedIn()) {
      alert('Please login to view your cart!');
      this.router.navigate(['/login']);
      return;
    }
    this.loadCart();
  }

  loadCart(): void {
    this.loading = true;
    this.cartService.getCartWithTotal().subscribe({
      next: ({ items, total }) => {
        this.cartItems = items;
        this.total = total;
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Failed to load cart.';
        this.loading = false;
      },
    });
  }

  updateQuantity(item: CartItem, change: number): void {
    const newQty = item.quantity + change;
    if (newQty <= 0) {
      this.removeItem(item);
      return;
    }
    item.quantity = newQty;
    this.cartService.updateCartItem(item).subscribe({
      next: updated => {
        item.quantity = updated.quantity;
        this.total = this.cartService.getTotal(this.cartItems);
      },
      error: () => alert('Failed to update quantity.'),
    });
  }

  removeItem(item: CartItem): void {
    if (!item.id) return;
    this.cartService.removeFromCart(item.id).subscribe({
      next: () => {
        this.cartItems = this.cartItems.filter(i => i.id !== item.id);
        this.total = this.cartService.getTotal(this.cartItems);
      },
      error: () => alert('Failed to remove item.'),
    });
  }

  clearCart(): void {
    this.cartService.clearCart().subscribe({
      next: () => {
        this.cartItems = [];
        this.total = 0;
      },
      error: () => alert('Failed to clear cart.'),
    });
  }

  getImage(item: CartItem): string {
    const img = item.product?.images?.[0]?.imageUrl;
    return img || 'assets/placeholder.png';
  }

  /** 🧾 Create order before proceeding to payment */
  placeOrder(): void {
    const customer = this.authService.getLoggedInCustomer();
    if (!customer?.id) {
      alert('Please login first!');
      this.router.navigate(['/login']);
      return;
    }

    // Validate form
    if (!this.shipping.name || !this.shipping.address || !this.shipping.city || !this.shipping.pinCode || !this.shipping.contact) {
      alert('Please fill all shipping details!');
      return;
    }

    const payload = {
      customerId: customer.id,
      shipping: this.shipping,
      items: this.cartItems.map(it => ({
        productId: it.product.id,
        quantity: it.quantity
      })),
      discountPercent: 5,
      gstPercent: 18
    };

    this.http.post(this.orderApiUrl, payload).subscribe({
      next: (order: any) => {
        localStorage.setItem('lastOrder', JSON.stringify(order)); // store for payment
        this.router.navigate(['/payment']);
      },
      error: err => {
        console.error('Order creation failed:', err);
        alert('Failed to place order.');
      }
    });
  }
}
