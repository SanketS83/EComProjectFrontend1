import { Component, OnInit } from '@angular/core';
import { OrderService } from '../../../services/order.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {

  data: any = {};
  loading = true;

  constructor(private orderService: OrderService) {}

  ngOnInit(): void {
    this.orderService.getDashboard().subscribe({
       next: res => {
       setTimeout(() => {
         this.data = res;
        this.loading = false;
       }, 500);
      },
      error: err => {
        console.error(err);
        this.loading = false;
      }
    });
  }

  getPercent(value: number): number {
    if (!this.data.totalOrders) return 0;
    return (value / this.data.totalOrders) * 100;
  }
}
