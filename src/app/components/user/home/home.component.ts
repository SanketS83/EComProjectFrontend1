import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CategoryService, Category } from '../../../services/category.service';
import { ProductService, Product } from '../../../services/product.service';
import { CompanyService, Company } from '../../../services/company.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {
  categories: Category[] = [];
  products: Product[] = [];
  companies: Company[] = [];
  loading = true;

  constructor(
    private categoryService: CategoryService,
    private productService: ProductService,
    private companyService: CompanyService
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;

    this.categoryService.getAll().subscribe({
      next: (data) => (this.categories = data),
      error: (err) => console.error('Error loading categories', err),
    });

    this.companyService.getAll().subscribe({
      next: (data) => (this.companies = data),
      error: (err) => console.error('Error loading companies', err),
    });

    this.productService.getAll().subscribe({
      next: (data) => {
        this.products = data.slice(0, 6); // show featured products
        this.loading = false;
      },
      error: (err) => console.error('Error loading products', err),
    });
  }
}
