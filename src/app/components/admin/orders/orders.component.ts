import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OrderService } from '../../../services/order.service';
import { ProductService } from '../../../services/product.service';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './orders.component.html',
  styleUrl: './orders.component.css'
})
export class OrdersComponent implements OnInit {

  orders: any[] = [];
  productImageMap: { [key: number]: string } = {}; // 🔥 key = productId

  constructor(
    private orderService: OrderService,
    private productService: ProductService
  ) {}

  ngOnInit(): void {
    this.loadProducts();  // load images first
    this.loadOrders();
  }

  // ✅ Load all products and map images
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
    this.orderService.getAll().subscribe({
      next: (res) => {
        this.orders = res;

        this.orders.forEach(o => o.newStatus = o.status);
      },
      error: (err) => console.error(err)
    });
  }

  updateStatus(order: any) {
    this.orderService.updateStatus(order.id, order.newStatus).subscribe({
      next: () => {
        alert('✅ Order updated successfully');
        this.loadOrders();
      },
      error: (err) => alert('❌ Error: ' + err.message)
    });
  }

  // ✅ Get image using productId
  getProductImage(productId: number): string {
    return this.productImageMap[productId] || 'assets/placeholder.png';
  }
}