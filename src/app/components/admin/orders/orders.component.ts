import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OrderService } from '../../../services/order.service';
import { ProductService } from '../../../services/product.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './orders.component.html',
  styleUrl: './orders.component.css'
})
export class OrdersComponent implements OnInit {
  isLoading = false;
  orders: any[] = [];

  constructor(
    private orderService: OrderService,
  ) { }

  ngOnInit(): void {
    this.loadOrders();
  }



  loadOrders() {
    this.isLoading = true;

    this.orderService.getAll().subscribe({
      next: (res) => {
        setTimeout(() => {   // keep your smooth delay
          this.orders = res;
          this.orders.forEach(o => o.newStatus = o.status);
          this.isLoading = false;
        }, 800); // shorter feels snappier than 1500
      },
      error: (err) => {
        this.isLoading = false;
        Swal.fire('Error', err.message, 'error');
      }
    });
  }

  updateStatus(order: any) {
    this.orderService.updateStatus(order.id, order.newStatus).subscribe({
      next: () => {
        alert(' Order updated successfully');
        this.loadOrders();
      },
      error: (err) => alert('❌ Error: ' + err.message)
    });
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'IN_PROCESS': return 'bg-warning';
      case 'DISPATCH': return 'bg-info';
      case 'DELIVERED': return 'bg-success';
      case 'REJECT':
      case 'CANCELLED': return 'bg-danger';
      default: return 'bg-secondary';
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'IN_PROCESS': return 'Processing';
      case 'DISPATCH': return 'Dispatched';
      case 'DELIVERED': return 'Delivered';
      case 'REJECT': return 'Rejected';
      case 'CANCELLED': return 'Cancelled';
      default: return status;
    }
  }
}