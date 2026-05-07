import { CommonModule, CurrencyPipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { OrderService } from '../../../services/order.service';
import { AuthService } from '../../../services/auth.service';
import { ProductService } from '../../../services/product.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-my-order',
  standalone: true,
  imports: [CommonModule,CurrencyPipe],
  templateUrl: './my-order.component.html',
  styleUrl: './my-order.component.css'
})
export class MyOrderComponent implements OnInit {
  isLoading=false;
  orders: any[] = [];

  constructor(
    private orderService: OrderService,
    private auth: AuthService,
  ) { }

  ngOnInit(): void {
    this.loadOrders();
  }

  

  loadOrders() {
    this.isLoading=true
    const customer = this.auth.getLoggedInCustomer();

    if (customer?.id) {
      this.orderService.getMyOrders(customer.id).subscribe({
        next: (res) => {
          setTimeout(() => {
            this.orders = res;
            this.isLoading=false;
            console.log(res);
          }, 800);
        },
        error: (err) => console.error(err)
      });
    }
  }

  payNow(orderId: number) {

  Swal.fire({
    title: 'Redirecting...',
    text: 'Taking you to payment gateway',
    allowOutsideClick: false,
    didOpen: () => Swal.showLoading()
  });

  this.orderService.retryPayment(orderId).subscribe({
    next: (res: any) => {

      Swal.close();
      window.location.href = res.url;

    },
    error: () => {

      Swal.fire({
        icon: 'error',
        title: 'Payment Failed',
        text: 'Unable to initiate payment'
      });

    }
  });
}

  
  cancelOrder(orderId: number) {

  Swal.fire({
    title: 'Cancel Order?',
    text: 'Are you sure you want to cancel this order?',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonColor: '#3085d6',
    confirmButtonText: 'Yes, cancel it',
    cancelButtonText: 'No'
  }).then((result) => {

    if (!result.isConfirmed) return;

    this.orderService.cancelOrder(orderId).subscribe({
      next: () => {

        Swal.fire({
          icon: 'success',
          title: 'Cancelled!',
          text: 'Your order has been cancelled.',
          timer: 2000,
          showConfirmButton: false
        });

        this.loadOrders();
      },

      error: err => {

        Swal.fire({
          icon: 'error',
          title: 'Failed!',
          text: err.error?.message || 'Error cancelling order'
        });
        console.error(err);

      }
    });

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
      case 'CANCELLED': return 'bg-danger';
      case 'REFUNDED': return 'bg-info';
      default: return 'bg-secondary';
    }
  }

 getStatusLabel(status: string): string {
  switch (status) {
    case 'IN_PROCESS': return 'Processing';
    case 'DISPATCH': return 'Dispatched';
    case 'DELIVERED': return 'Delivered';
    case 'CANCELLED': return 'Cancelled';
    case 'REJECT': return 'Rejected';
    case 'REFUNDED': return 'Refunded';
    default: return status;
  }
}
}
