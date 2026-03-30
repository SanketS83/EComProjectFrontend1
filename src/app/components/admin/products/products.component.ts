import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService, Product, ProductDTO, ProductSpecification } from '../../../services/product.service';
import { CategoryService } from '../../../services/category.service';
import { CompanyService } from '../../../services/company.service';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './products.component.html',
  styleUrls: ['./products.component.scss']
})
export class ProductsComponent implements OnInit {

  products: Product[] = [];
  categories: any[] = [];
  companies: any[] = [];

  isEdit = false;

  newProduct: any = this.getEmptyProduct();
  imagePreview: string | null = null;

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private companyService: CompanyService
  ) {}

  ngOnInit(): void {
    this.loadProducts();
    this.loadCategories();
    this.loadCompanies();
  }

  getEmptyProduct() {
    return {
      name: '',
      description: '',
      price: 0,
      usedFor: '',
      stock: 0,
      available: true,
      categoryId: 0,
      companyId: 0,
      imageBase64: [],
      specifications: []
    };
  }

  loadProducts() {
    this.productService.getAll().subscribe(res => this.products = res);
  }

  loadCategories() {
    this.categoryService.getAll().subscribe(res => this.categories = res);
  }

  loadCompanies() {
    this.companyService.getAll().subscribe(res => this.companies = res);
  }

  // onImageSelected(event: any) {
  //   const file = event.target.files[0];
  //   if (!file) return;

  //   const reader = new FileReader();
  //   reader.onload = () => {
  //     this.newProduct.imageBase64 = reader.result as string;
  //     this.imagePreview = reader.result as string;
  //   };
  //   reader.readAsDataURL(file);
  // }

  onImageSelected(event: any) {
  const files = event.target.files;

  this.newProduct.imageBase64List = [];
  this.imagePreview = null;

  if (!files.length) return;

  Array.from(files).forEach((file: any) => {
    const reader = new FileReader();
    reader.onload = () => {
      this.newProduct.imageBase64.push(reader.result as string);

      // preview first image
      if (!this.imagePreview) {
        this.imagePreview = reader.result as string;
      }
    };
    reader.readAsDataURL(file);
  });
}

  addSpecification() {
    this.newProduct.specifications.push({ name: '', value: '' });
  }

  removeSpecification(index: number) {
    this.newProduct.specifications.splice(index, 1);
  }

  addProduct() {
    this.productService.add(this.newProduct).subscribe({
      next: () => {
        alert('✅ Product added successfully');
        this.resetForm();
        this.loadProducts();
      },
      error: err => alert('❌ Error: ' + (err.error?.error || err.message || JSON.stringify(err)))
    });
  }

  editProduct(p: Product) {
    this.isEdit = true;
    this.newProduct = {
      name: p.name,
      description: p.description,
      price: p.price,
      usedFor: p.usedFor,
      stock: p.stock,
      available: p.available,
      categoryId: p.category?.id || 0,
      companyId: p.company?.id || 0,
      imageBase64: p.images?.[0]?.imageUrl || '',
      specifications: p.specifications || [],
      id: p.id
    };
    this.imagePreview = p.images?.[0]?.imageUrl || null;
  }

  updateProduct() {
    if (!this.newProduct.id) return;

    this.productService.update(this.newProduct.id, this.newProduct).subscribe({
      next: () => {
        alert('✅ Product updated successfully');
        this.resetForm();
        this.loadProducts();
      },
      error: err => alert('❌ Error: ' + (err.error?.error || err.message || JSON.stringify(err)))
    });
  }

  deleteProduct(id: number) {
    if (!confirm('Are you sure you want to delete this product?')) return;

    this.productService.delete(id).subscribe(() => this.loadProducts());
  }

  resetForm() {
    this.isEdit = false;
    this.newProduct = this.getEmptyProduct();
    this.imagePreview = null;
  }
}
