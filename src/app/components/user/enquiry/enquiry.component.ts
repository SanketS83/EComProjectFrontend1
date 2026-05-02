import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { EnquiryService } from '../../../services/enquiry.service';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-enquiry',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './enquiry.component.html',
  styleUrls: ['./enquiry.component.css']
})
export class EnquiryComponent {
  enquiryForm!: FormGroup;
  submitting = false;
  submitted = false;

  constructor(private fb: FormBuilder, private enquiryService: EnquiryService) { }

  ngOnInit() {
    this.enquiryForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      mobile: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
      subject: ['', Validators.required],
      message: ['', Validators.required]
    });
  }

  submitEnquiry() {
    if (this.enquiryForm.invalid) {
      Swal.fire({
        icon: 'warning',
        title: 'Invalid Form',
        text: 'Please fill all required fields correctly'
      });
      return;
    }
    
    this.submitting = true;

    Swal.fire({
      title: 'Submitting...',
      text: 'Please wait',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    this.enquiryService.submit(this.enquiryForm.value).subscribe({
      next: () => {
        this.submitting = false;

        Swal.fire({
          icon: 'success',
          title: 'Enquiry Sent!',
          text: 'We will get back to you soon ',
          confirmButtonColor: '#3085d6'
        });

        this.enquiryForm.reset();
      },
      error: () => {
        this.submitting = false;

        Swal.fire({
          icon: 'error',
          title: 'Oops...',
          text: 'Something went wrong. Please try again later!'
        });
      }
    });
  }
}
