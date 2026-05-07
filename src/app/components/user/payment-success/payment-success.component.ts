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

     if (sessionId) {
    this.paymentService.confirmPayment(sessionId).subscribe({
      next: (res) => {
        this.order = res;
        this.loading = false;
      },
      error: () => {
        alert('Payment Failed');
        this.router.navigate(['/cart']);
      }
    });
  }

  //  COD flow (from localStorage)
  else {
    const data = localStorage.getItem('paymentData');

    if (!data) {
      alert('No payment data found');
      this.router.navigate(['/cart']);
      return;
    }

    const paymentRes = JSON.parse(data);

    //  IMPORTANT: extract order from response
    this.order = paymentRes.order;

    this.loading = false;

    // optional: clear after use
   // localStorage.removeItem('paymentData');
  }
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