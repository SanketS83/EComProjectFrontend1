import { Component } from '@angular/core';
import { OrderService } from '../../../services/order.service';
import { CommonModule } from '@angular/common';
import { Chart } from 'chart.js/auto';

@Component({
  selector: 'app-chart-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './chart-dashboard.component.html'
})
export class ChartDashboardComponent {

  data: any = {};
  loading = true;

  revenueChart: any;
  statusChart: any;
  paymentChart: any;

  constructor(private orderService: OrderService) { }

  ngOnInit(): void {
    this.orderService.getDashboard().subscribe(res => {
      this.data = res;
      console.log(res);
      this.loading = false;

      setTimeout(() => this.loadCharts(), 200);
    });
  }

  loadCharts() {
    this.renderRevenueChart();
    this.renderStatusChart();
    this.renderPaymentChart();
  }

  renderRevenueChart() {
    const labels = Object.keys(this.data.revenueTrend || {});
    const values = Object.values(this.data.revenueTrend || {});

    if (this.revenueChart) this.revenueChart.destroy();

    this.revenueChart = new Chart('revenueChart', {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Revenue',
          data: values,
          borderWidth: 3,
          fill: true,
          tension: 0.4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false
      }
    });
  }

  renderStatusChart() {
    const labels = ['Delivered', 'Cancelled', 'Confirmed'];
    const values = [
      this.data.delivered,
      this.data.cancelled,
      this.data.confirmed,
    ];

    if (this.statusChart) this.statusChart.destroy();

    this.statusChart = new Chart('statusChart', {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{ data: values }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false
      }
    });
  }

  renderPaymentChart() {
    const labels = ['Paid', 'Pending', 'Refunded'];
    const values = [
      this.data.paid,
      this.data.pendingPayments,
      this.data.refundedPayments
    ];

    if (this.paymentChart) this.paymentChart.destroy();

    this.paymentChart = new Chart('paymentChart', {
      type: 'pie',
      data: {
        labels,
        datasets: [{ data: values }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false
      }
    });
  }

  getAvgOrderValue() {
    return this.data.totalOrders
      ? Math.round(this.data.totalRevenue / this.data.totalOrders)
      : 0;
  }

  getCancelRate() {
    return this.data.totalOrders
      ? Math.round((this.data.cancelled / this.data.totalOrders) * 100)
      : 0;
  }

  getDeliveryRate() {
    return this.data.totalOrders
      ? Math.round((this.data.delivered / this.data.totalOrders) * 100)
      : 0;
  }

  getPaymentSuccessRate() {
    const total = this.data.paid + this.data.pendingPayments + this.data.refundedPayments;
    return total ? Math.round((this.data.paid / total) * 100) : 0;
  }
}