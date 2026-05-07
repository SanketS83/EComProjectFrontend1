import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// Excel
import * as XLSX from 'xlsx';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { saveAs } from 'file-saver';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.css'
})
export class ReportsComponent implements OnInit {
  type: string = '';
  data: any[] = [];
  columns: string[] = [];
  loading = false;
  fromDate = '';
  toDate = '';
  cities: string[] = [];
  city: string = '';

  constructor(private route: ActivatedRoute, private http: HttpClient) { }

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      this.type = params.get('type')!;
      this.loadData(); // 🔥 reload API on route change
    });

    // 🔥 Load cities
    this.http.get<string[]>('http://localhost:8080/api/orders/cities')
      .subscribe(res => {
        this.cities = res;
      });

  }

  // 🔹 Load Data from Backend
  loadData() {
    this.loading = true;

    let url = `http://localhost:8080/api/${this.type}`;

    if (this.type === 'orders') {
      url = `http://localhost:8080/api/orders/filter?fromDate=${this.fromDate}&toDate=${this.toDate}&city=${this.city}`;
    }

    this.http.get<any[]>(url).subscribe({
      next: res => {

       setTimeout(() => {
         this.data = res.map(item => {
          delete item.images;
          delete item.imageUrl;
          delete item.logoUrl;
          delete item.createdAt;
          delete item.specifications;
          delete item.items;
          delete item.passwordHash;
          return item;
        });

        this.columns = this.data.length ? Object.keys(this.data[0]) : [];
        this.loading = false;

        //  SweetAlert for empty data
        if (this.data.length === 0) {
          Swal.fire({
            icon: 'info',
            title: 'No Data Found',
            text: 'Try different filters or report',
            timer: 2000,
            showConfirmButton: false
          });
        }
       }, 800);
      },

      error: () => {
        this.loading = false;

        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Failed to load report'
        });
      }
    });
  }

  getValue(row: any, col: string): any {

    const value = row[col];

    //  Handle null/undefined
    if (value === null || value === undefined) return '';

    if (col.toLowerCase().includes('date')) {
      return new Date(value).toLocaleDateString();
    }

    //  Handle nested object
    if (typeof value === 'object') {

      //  Case 2: Payment
      if (value.paymentMethod) {
        return `${value.paymentMethod} (Rs.${value.netAmount})`;
      }

      //  Case 3: Shipping
      //if (value.address) return value.address;

      //  Case 4: Shipping
      if (value.city && value.pinCode) {
        return `${value.name}, ${value.city} - ${value.pinCode}`;
      }

      //  Case 1: Customer / Category / Company
      if (value.name) return value.name;

      //  Case 5: Array (images/specs/items)
      if (Array.isArray(value)) {
        return value.length + ' items';
      }
      return JSON.stringify(value); // fallback
    }
    return value;
  }

  //  Generate PDF (Frontend)
  downloadPdf() {

    const doc = new jsPDF();

    doc.text(this.type.toUpperCase() + ' REPORT', 14, 10);

    autoTable(doc, {
      head: [this.columns],
      body: this.data.map(row =>
        this.columns.map(col => this.getValue(row, col))
      ),
    });

    doc.save(this.type + '_report.pdf');

    Swal.fire({
      icon: 'success',
      title: 'PDF Downloaded',
      timer: 1200,
      showConfirmButton: false
    });
  }

  //  Generate Excel (Frontend)
  downloadExcel() {

    const formattedData = this.data.map(row => {
      const obj: any = {};
      this.columns.forEach(col => {
        obj[col] = this.getValue(row, col);
      });
      return obj;
    });

    const worksheet = XLSX.utils.json_to_sheet(formattedData);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, 'Report');

    const excelBuffer = XLSX.write(workbook, {
      bookType: 'xlsx',
      type: 'array'
    });

    const blob = new Blob([excelBuffer], {
      type: 'application/octet-stream'
    });

    saveAs(blob, this.type + '_report.xlsx');

    Swal.fire({
      icon: 'success',
      title: 'Excel Downloaded',
      timer: 1200,
      showConfirmButton: false
    });
  }
}
