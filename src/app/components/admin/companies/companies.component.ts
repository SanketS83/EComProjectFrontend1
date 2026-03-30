import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CompanyService, Company } from '../../../services/company.service';

@Component({
  selector: 'app-companies',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './companies.component.html',
  styleUrls: ['./companies.component.scss']
})
export class CompaniesComponent implements OnInit {

  companies: Company[] = [];
  newCompany: Company = { name: '', logoUrl: '' };
  isEdit = false;
  logoPreview: string | null = null;

  constructor(private companyService: CompanyService) {}

  ngOnInit(): void {
    this.loadCompanies();
  }

  loadCompanies() {
    this.companyService.getAll().subscribe(res => this.companies = res);
  }

  onLogoSelected(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      this.newCompany.logoUrl = reader.result as string;
      this.logoPreview = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  addCompany() {
    this.companyService.add(this.newCompany).subscribe({
      next: () => {
        alert('✅ Company added successfully');
        this.resetForm();
        this.loadCompanies();
      }
    });
  }

  editCompany(c: Company) {
    this.isEdit = true;
    this.newCompany = { ...c };
    this.logoPreview = c.logoUrl;
  }

  updateCompany() {
    if (!this.newCompany.id) return;
    this.companyService.update(this.newCompany.id, this.newCompany).subscribe({
      next: () => {
        alert('✅ Company updated successfully');
        this.resetForm();
        this.loadCompanies();
      }
    });
  }

  deleteCompany(id: number) {
    if (!confirm('Are you sure want to delete this company?')) return;
    this.companyService.delete(id).subscribe({
      next: () => {
        alert('🗑️ Company deleted');
        this.loadCompanies();
      }
    });
  }

  resetForm() {
    this.isEdit = false;
    this.newCompany = { name: '', logoUrl: '' };
    this.logoPreview = null;
  }
}
