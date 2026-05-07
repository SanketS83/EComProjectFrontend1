import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ProductService, Product } from '../../../services/product.service';
import { CartService } from '../../../services/cart.service';
import { AuthService } from '../../../services/auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './product-detail.component.html',
})
export class ProductDetailComponent implements OnInit {
  product: Product | null = null;
selectedImage: string | null = null;

selectImage(img: string) {
  this.selectedImage = img;
}
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService,
    private cartService: CartService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) this.loadProduct(+id);
  }

  loadProduct(id: number) {
    this.productService.getById(id).subscribe({
      next: data => (this.product = data),
      error: err => console.error(err),
    });
  }

  getProductImage(): string {
    return this.product?.images?.[0]?.imageUrl || 'assets/placeholder.png';
  }

 addToCart() {
  if (!this.authService.isLoggedIn()) {
    Swal.fire({
      icon: 'warning',
      title: 'Login Required',
      confirmButtonText: 'Login'
    }).then(r => r.isConfirmed && this.router.navigate(['/login']));
    return;
  }

  if (!this.product) return;

  this.cartService.addToCart(this.product, 1).subscribe({
    next: () => {

      //  animation
      this.cartService.triggerBounce();

      //  toast instead of popup
      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'success',
        title: 'Added to cart',
        showConfirmButton: false,
        timer: 2000
      });
    }
  });
}
}
