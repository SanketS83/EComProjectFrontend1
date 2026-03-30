import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { PaymentService, Payment } from '../../../services/payment.service';
import { CartService } from '../../../services/cart.service';

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule,RouterLink],
  templateUrl: './payment.component.html',
  styleUrls: ['./payment.component.scss']
})
export class PaymentComponent implements OnInit {
  paymentForm!: FormGroup;
  submitting = false;
  successMessage = '';
  totalAmount = 0;
  netAmount = 0;
  gstPercent = 18;
  discountPercent = 5;
  orderId!: number;

  constructor(
    private fb: FormBuilder,
    private paymentService: PaymentService,
    private cartService: CartService,
    private router: Router
  ) {}

  ngOnInit() {
    // Get last order from localStorage
    const lastOrder = JSON.parse(localStorage.getItem('lastOrder') || '{}');
    if (!lastOrder?.id) {
      alert('No order found. Please place an order first.');
      this.router.navigate(['/cart']);
      return;
    }

    this.orderId = lastOrder.id;
    this.totalAmount = lastOrder.totalAmount || 0;
    this.updateNetAmount();

    this.paymentForm = this.fb.group({
      paymentMethod: ['Card', Validators.required],
    });
  }

  updateNetAmount() {
    const gst = (this.totalAmount * this.gstPercent) / 100;
    const discount = (this.totalAmount * this.discountPercent) / 100;
    this.netAmount = this.totalAmount + gst - discount;
  }

  generateTransactionRef(): string {
    return 'TXN-' + Math.random().toString(36).substring(2, 10).toUpperCase();
  }

  makePayment() {
    if (this.paymentForm.invalid) return;
    this.submitting = true;

    const txnRef = this.generateTransactionRef();

    const paymentData: Payment = {
      orderId: this.orderId,
      paymentDate: new Date().toISOString().split('T')[0],
      paymentMethod: this.paymentForm.value.paymentMethod,
      gstPercent: this.gstPercent,
      discountPercent: this.discountPercent,
      totalAmount: this.totalAmount,
      netAmount: this.netAmount,
      transactionRef: txnRef
    };

    this.paymentService.makePayment(paymentData).subscribe({
      next: () => {
        this.submitting = false;
        this.successMessage = `✅ Payment successful! Transaction Ref: ${txnRef}`;
        localStorage.removeItem('cart');
        localStorage.removeItem('lastOrder');
      },
      error: (err) => {
        this.submitting = false;
        console.error('Payment failed:', err);
        alert('Payment failed. Please try again.');
      }
    });
  }
}
