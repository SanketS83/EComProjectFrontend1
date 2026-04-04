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

  constructor(private orderService: OrderService) {}

  ngOnInit(): void {
    this.orderService.getDashboard().subscribe({
      next: res => this.data = res,
      error: err => console.error(err)
    });
  }
}
