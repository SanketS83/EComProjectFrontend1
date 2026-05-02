import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService, Product, ProductDTO, ProductSpecification } from '../../../services/product.service';
import { CategoryService } from '../../../services/category.service';
import { CompanyService } from '../../../services/company.service';
import Swal from 'sweetalert2';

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
  ) { }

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

  this.newProduct.imageBase64 = [];
  this.imagePreview = null;

  if (!files.length) return;

  const MAX_SIZE = 150 * 1024; //  100 KB (change if needed)

  Array.from(files).forEach((file: any) => {

    //  Size validation
    if (file.size > MAX_SIZE) {
      Swal.fire({
        icon: 'error',
        title: 'Image Too Large',
        text: `File "${file.name}" exceeds 150KB limit`,
      });
      return;
    }

    //  Read file
    const reader = new FileReader();
    reader.onload = () => {
      this.newProduct.imageBase64.push(reader.result as string);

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

    if (!this.newProduct.name || !this.newProduct.price) {
      Swal.fire({
        icon: 'warning',
        title: 'Incomplete Form',
        text: 'Please fill all required fields'
      });
      return;
    }
    Swal.fire({
      title: 'Adding Product...',
      text: 'Please wait',
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading()
    });

    this.productService.add(this.newProduct).subscribe({
      next: () => {
        Swal.fire({
          icon: 'success',
          title: 'Product Added!',
          text: 'Your product has been added successfully',
          timer: 2000,
          showConfirmButton: false
        });

        this.resetForm();
        this.loadProducts();
      },
      error: err => {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: err.error?.error || 'Something went wrong!'
        });
      }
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
      imageBase64: p.images?.map(img => img.imageUrl) || [],
      specifications: p.specifications || [],
      id: p.id
    };
    this.imagePreview = p.images?.[0]?.imageUrl || null;
  }

  updateProduct() {
    if (!this.newProduct.id) return;

    Swal.fire({
      title: 'Updating Product...',
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading()
    });

    this.productService.update(this.newProduct.id, this.newProduct).subscribe({
      next: () => {
        Swal.fire({
          icon: 'success',
          title: 'Updated!',
          text: 'Product updated successfully',
          timer: 2000,
          showConfirmButton: false
        });

        this.resetForm();
        this.loadProducts();
      },
      error: err => {
        Swal.fire({
          icon: 'error',
          title: 'Update Failed',
          text: err.error?.error || 'Something went wrong'
        });
        console.error(err);
      }
    });
  }

  deleteProduct(id: number) {
    Swal.fire({
      title: 'Are you sure?',
      text: 'This product will be permanently deleted!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!'
    }).then((result) => {
      if (result.isConfirmed) {

        this.productService.delete(id).subscribe(() => {
          Swal.fire({
            icon: 'success',
            title: 'Deleted!',
            text: 'Product has been deleted.',
            timer: 2000,
            showConfirmButton: false
          });

          this.loadProducts();
        });

      }
    });
  }

  resetForm() {
    this.isEdit = false;
    this.newProduct = this.getEmptyProduct();
    this.imagePreview = null;
  }
}
