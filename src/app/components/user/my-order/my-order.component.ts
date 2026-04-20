import { CommonModule, CurrencyPipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { OrderService } from '../../../services/order.service';
import { AuthService } from '../../../services/auth.service';
import { ProductService } from '../../../services/product.service';

@Component({
  selector: 'app-my-order',
  standalone: true,
  imports: [CommonModule,CurrencyPipe],
  templateUrl: './my-order.component.html',
  styleUrl: './my-order.component.css'
})
export class MyOrderComponent implements OnInit {
  orders: any[] = [];
  productImageMap: { [key: number]: string } = {}; // ✅ SAME AS ADMIN

  constructor(
    private orderService: OrderService,
    private auth: AuthService,
    private productService: ProductService
  ) { }

  ngOnInit(): void {
    this.loadProducts();   //  first load images
    this.loadOrders();
  }

  //  Load all products and map images
  loadProducts() {
    this.productService.getAll().subscribe({
      next: (products) => {
        products.forEach(p => {
          if (p.images && p.images.length > 0) {
            this.productImageMap[p.id!] = p.images[0].imageUrl;
          }
        });
      },
      error: err => console.error(err)
    });
  }

  loadOrders() {
    const customer = this.auth.getLoggedInCustomer();

    if (customer?.id) {
      this.orderService.getMyOrders(customer.id).subscribe({
        next: (res) => {this.orders = res;
          console.log(res);
        },
        error: (err) => console.error(err)
      });
    }
  }

  payNow(orderId: number) {
  this.orderService.retryPayment(orderId).subscribe({
    next: (res: any) => {
      window.location.href = res.url; // redirect to Stripe
    },
    error: () => alert('Payment initiation failed')
  });
}

  //  Use mapped image instead of API URL
  getProductImage(productId: number): string {
    return this.productImageMap[productId] || 'assets/placeholder.png';
  }
  
  cancelOrder(orderId: number) {
    if (!confirm('Are you sure you want to cancel this order?')) return;

    this.orderService.cancelOrder(orderId).subscribe({
      next: () => {
        alert('❌ Order Cancelled');
        this.loadOrders();
      },
      error: err => alert(err.error?.message || 'Error cancelling order')
    });
  }

  getStatusWidth(status: string): string {
    switch (status) {
      case 'IN_PROCESS': return '33%';
      case 'DISPATCH': return '66%';
      case 'DELIVERED': return '100%';
      default: return '0%';
    }
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'IN_PROCESS': return 'bg-warning';
      case 'DISPATCH': return 'bg-info';
      case 'DELIVERED': return 'bg-success';
      case 'REJECT': return 'bg-danger';
      default: return 'bg-secondary';
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'IN_PROCESS': return 'Processing';
      case 'DISPATCH': return 'Dispatched';
      case 'DELIVERED': return 'Delivered';
      case 'REJECT': return 'Rejected';
      default: return status;
    }
  }
}
