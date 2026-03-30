import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { ProductService, Product } from '../../../services/product.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './product-list.component.html',
})
export class ProductListComponent implements OnInit {
  products: Product[] = [];
  filteredProducts: Product[] = [];
  searchTerm = '';
  categoryFilter = '';
  companyFilter='';

  constructor(private productService: ProductService, private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.loadProducts();
    this.route.queryParams.subscribe(params => {
      if (params['category']) {
        this.categoryFilter = params['category'];
        this.applyFilters();
      }
      else if(params['company']){
        this.companyFilter = params['company'];
        this.applyFilters();
      }
    });
  }

  loadProducts() {
    this.productService.getAll().subscribe({
      next: (data) => {
        this.products = data;
        this.filteredProducts = data;
        this.applyFilters();
      },
      error: (err) => console.error(err),
    });
  }

  applyFilters() {
    this.filteredProducts = this.products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchesCategory = !this.categoryFilter || p.category?.name === this.categoryFilter;
      const matchesCompany = !this.companyFilter || p.company?.name === this.companyFilter;
      return matchesSearch && matchesCategory && matchesCompany;
    });
  }

  getProductImage(p: Product): string {
    if (p.images?.length) return p.images[0].imageUrl;
    return 'assets/placeholder.png';
  }
}
