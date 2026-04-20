import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PaymentService } from '../../../services/payment.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-payment-success',
  standalone: true,
  imports: [CommonModule,RouterLink],
  templateUrl: './payment-success.component.html',
  styleUrl: './payment-success.component.css'
})
export class PaymentSuccessComponent implements OnInit {

    loading = true;
  order: any;
  
  constructor(
    private route: ActivatedRoute,
   private paymentService: PaymentService,
    private router: Router
  ) {}

    ngOnInit(): void {
    const sessionId = this.route.snapshot.queryParamMap.get('session_id');

    if (!sessionId) {
      alert('Invalid payment session');
      this.router.navigate(['/cart']);
      return;
    }

    this.paymentService.confirmPayment(sessionId).subscribe({
      next: (res) => {
        this.order = res;
        this.loading = false;
      },
      error: () => {
        alert(' Payment Failed');
        this.router.navigate(['/cart']);
      }
    });
  }

  getTotal(): number {
    return this.order?.items?.reduce((sum: number, i: any) => sum + i.total, 0) || 0;
  }

  getGST(): number {
    return this.getTotal() * 0.18;
  }

  getDiscount(): number {
    return this.getTotal() * 0.05;
  }

  getNet(): number {
    return this.getTotal() + this.getGST() - this.getDiscount();
  }

  printInvoice() {
    window.print();
  }
}