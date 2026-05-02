import { Component, OnInit } from '@angular/core';
import { CartService, CartItem } from '../../../services/cart.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { HttpClient } from '@angular/common/http';
import { OrderService } from '../../../services/order.service';
import Swal from 'sweetalert2';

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

  // 🏠 Shipping info form
  shipping: {
    name: string;
    address: string;
    city: string;
    pinCode: string;
    contact: string;
  } = {
      name: '',
      address: '',
      city: '',
      pinCode: '',
      contact: ''
    };

  constructor(
    private cartService: CartService,
    private authService: AuthService,
    private orderService: OrderService,
    private router: Router
  ) { }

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
      error: () => {
        Swal.fire({
          icon: 'error',
          title: 'Oops',
          text: 'Failed to update quantity'
        });
      }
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

  placeOrder(): void {
    const customer = this.authService.getLoggedInCustomer();
    type ShippingKey = keyof typeof this.shipping;
    if (!customer?.id) {
      Swal.fire({
        icon: 'warning',
        title: 'Login Required',
        confirmButtonText: 'Login'
      }).then(r => r.isConfirmed && this.router.navigate(['/login']));
      return;
    }

    const form = document.querySelectorAll('input');

    form.forEach((input: HTMLInputElement) => {
      const name = input.getAttribute('name') as ShippingKey | null;

      if (name && name in this.shipping) {
        this.shipping[name] = input.value;
      }
    });

    // Validate shipping
    if (!this.shipping.name || !this.shipping.address || !this.shipping.city || !this.shipping.pinCode || !this.shipping.contact) {
      Swal.fire({
        icon: 'warning',
        title: 'Incomplete Form',
        text: 'Please fill all required fields',
        timer: 2000,
        showConfirmButton: false
      });
      return;
    }

    this.orderService.placeOrder(
      this.cartItems,
      this.shipping,
      5,   // discountPercent
      18   // gstPercent
    ).subscribe({
      next: (res: any) => {
        localStorage.setItem('lastOrder', JSON.stringify(res.order));

        //  clear cart after order
        this.cartService.clearCart().subscribe({
          next: () => {
            this.cartItems = [];
            this.loadCart();
            this.total = 0;
          }
        });

        this.router.navigate(['/payment']);
      },
      error: err => {
        Swal.fire({
          icon: 'error',
          title: 'Oops',
          text: 'Failed to place order'
        });
        console.error(err);
        //alert('Failed to place order.');
      }
    });
  }
}
