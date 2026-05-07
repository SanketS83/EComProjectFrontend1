import { Routes } from '@angular/router';
import { UserLayoutComponent } from './layouts/user-layout/user-layout.component';
import { AdminLayoutComponent } from './layouts/admin-layout/admin-layout.component';
import { LoginComponent } from './components/admin/login/login.component';
import { AdminAuthGuard } from './guards/admin-auth.guard';
import { CustomerAuthGuard } from './guards/customer-auth-guard.guard';

export const routes: Routes = [
  {
    path: '',
    component: UserLayoutComponent,
    children: [
      { path: '', loadComponent: () => import('./components/user/home/home.component').then(m => m.HomeComponent) },
      { path: 'products', loadComponent: () => import('./components/user/product-list/product-list.component').then(m => m.ProductListComponent) },
      { path: 'products/:id', loadComponent: () => import('./components/user/product-detail/product-detail.component').then(m => m.ProductDetailComponent) },
      { path: 'cart', canActivate: [CustomerAuthGuard], loadComponent: () => import('./components/user/cart/cart.component').then(m => m.CartComponent) },
      { path: 'payment', canActivate: [CustomerAuthGuard], loadComponent: () => import('./components/user/payment/payment.component').then(m => m.PaymentComponent) },
      { path: 'feedback', canActivate: [CustomerAuthGuard], loadComponent: () => import('./components/user/feedback/feedback.component').then(m => m.FeedbackComponent) },
      {
        path: 'my-orders',
        canActivate: [CustomerAuthGuard],
        loadComponent: () => import('./components/user/my-order/my-order.component')
          .then(m => m.MyOrderComponent)
      },
      {
        path: 'payment-success',
        canActivate: [CustomerAuthGuard],
        loadComponent: () => import('./components/user/payment-success/payment-success.component')
          .then(m => m.PaymentSuccessComponent)
      },
      {
        path: 'payment-failed',
        canActivate: [CustomerAuthGuard],
        loadComponent: () => import('./components/user/payment-failed/payment-failed.component')
          .then(m => m.PaymentFailedComponent)
      },
      { path: 'enquiry', loadComponent: () => import('./components/user/enquiry/enquiry.component').then(m => m.EnquiryComponent) },
      { path: 'login', loadComponent: () => import('./components/user/login/login.component').then(m => m.LoginComponent) },
      { path: 'register', loadComponent: () => import('./components/user/register/register.component').then(m => m.RegisterComponent) },
    ],
  },
  {
    path: 'admin/login',
    component: LoginComponent,
  },
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [AdminAuthGuard],
    children: [
      { path: 'dashboard', loadComponent: () => import('./components/admin/dashboard/dashboard.component').then(m => m.DashboardComponent) },
      { path: 'dashboard1', loadComponent: () => import('./components/admin/chart-dashboard/chart-dashboard.component').then(m => m.ChartDashboardComponent) },
      { path: 'products', loadComponent: () => import('./components/admin/products/products.component').then(m => m.ProductsComponent) },
      { path: 'categories', loadComponent: () => import('./components/admin/categories/categories.component').then(m => m.CategoriesComponent) },
      { path: 'companies', loadComponent: () => import('./components/admin/companies/companies.component').then(m => m.CompaniesComponent) },
      { path: 'orders', loadComponent: () => import('./components/admin/orders/orders.component').then(m => m.OrdersComponent) },
      { path: 'feedback', loadComponent: () => import('./components/admin/feedback/feedback.component').then(m => m.FeedbackComponent) },
      { path: 'enquiries', loadComponent: () => import('./components/admin/enquiries/enquiries.component').then(m => m.EnquiriesComponent) },
      { path: 'reports/:type', loadComponent: () => import('./components/admin/reports/reports.component').then(m => m.ReportsComponent) }
    ],
  },
  { path: '**', redirectTo: '' },
];
