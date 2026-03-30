import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FeedbackService } from '../../../services/feedback.service';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-feedback',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './feedback.component.html',
  styleUrls: ['./feedback.component.css']
})
export class FeedbackComponent {
  feedbackForm!: FormGroup;
  submitting = false;
  submitted = false;

  constructor(private fb: FormBuilder, private feedbackService: FeedbackService) {}

  ngOnInit() {
    this.feedbackForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      mobile: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
      productQuality: [0, Validators.required],
      productPrice: [0, Validators.required],
      orderProcess: [0, Validators.required],
      deliveryService: [0, Validators.required],
      suggestion: ['']
    });
  }

  setRating(control: string, rating: number) {
    this.feedbackForm.get(control)?.setValue(rating);
  }

  submitFeedback() {
    if (this.feedbackForm.invalid) return;
    this.submitting = true;
    this.feedbackService.submit(this.feedbackForm.value).subscribe({
      next: () => {
        alert("Feedback submitted..!");
        this.submitting = false;
        this.submitted = true;
        this.feedbackForm.reset();
      },
      error: () => (this.submitting = false)
    });
  }
}
