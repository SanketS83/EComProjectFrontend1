import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CategoryService, Category } from '../../../services/category.service';


@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './categories.component.html',
  styleUrl: './categories.component.css'
})
export class CategoriesComponent implements OnInit {

  categories: Category[] = [];
  newCategory: Category = { name: '', imageUrl: '' };
  isEdit = false;
  imagePreview: string | null = null;

  constructor(private categoryService: CategoryService) {}

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories() {
  this.categoryService.getAll().subscribe({
    next: (res) => {
      console.log('Categories from backend:', res);
      this.categories = res;
    },
    error: (err) => {
      console.error('Error fetching categories:', err);
    }
  });
}


  onImageSelected(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      this.newCategory.imageUrl = reader.result as string;
      this.imagePreview = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  addCategory() {
    this.categoryService.add(this.newCategory).subscribe({
      next: () => {
        alert('✅ Category added successfully');
        this.resetForm();
        this.loadCategories();
      }
    });
  }

  editCategory(c: Category) {
    this.isEdit = true;
    this.newCategory = { ...c };
    this.imagePreview = c.imageUrl;
  }

  updateCategory() {
    if (!this.newCategory.id) return;
    this.categoryService.update(this.newCategory.id, this.newCategory).subscribe({
      next: () => {
        alert('✅ Category updated successfully');
        this.resetForm();
        this.loadCategories();
      }
    });
  }
   
  deleteCategory(id: number) {
    if (!confirm('Are you sure want to delete this category?')) return;
    this.categoryService.delete(id).subscribe({
      next: () => {
        alert('🗑️ Category deleted');
        this.loadCategories();
      }
    });
  }

  resetForm() {
    this.isEdit = false;
    this.newCategory = { name: '', imageUrl: '' };
    this.imagePreview = null;
  }
}
