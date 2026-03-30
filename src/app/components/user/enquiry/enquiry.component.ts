import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { EnquiryService } from '../../../services/enquiry.service';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';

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

  constructor(private fb: FormBuilder, private enquiryService: EnquiryService) {}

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
    if (this.enquiryForm.invalid) return;
    this.submitting = true;
    this.enquiryService.submit(this.enquiryForm.value).subscribe({
      next: () => {
        this.submitting = false;
        this.submitted = true;
        this.enquiryForm.reset();
      },
      error: () => (this.submitting = false)
    });
  }
}
