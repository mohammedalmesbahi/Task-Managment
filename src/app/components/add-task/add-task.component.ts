import { Component, OnInit, OnDestroy, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { TaskService } from '../../services/task.service';
import { TaskStatus } from '../../models/task.model';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-add-task',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './add-task.component.html',
  styleUrls: ['./add-task.component.css']
})
export class AddTaskComponent implements OnInit, OnDestroy {
  taskForm!: FormGroup;
  TaskStatus = TaskStatus;

  @Output() taskAdded = new EventEmitter<void>();

  statusOptions = [
    { value: TaskStatus.Pending, label: 'قيد الانتظار', icon: 'hourglass-split' },
    { value: TaskStatus.InProgress, label: 'قيد التنفيذ', icon: 'arrow-repeat' },
    { value: TaskStatus.Completed, label: 'مكتملة', icon: 'check-circle' }
  ];

  private destroy$ = new Subject<void>();

  constructor(
    private taskService: TaskService,
    private fb: FormBuilder
  ) { }

  ngOnInit(): void {
    this.initializeForm();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  initializeForm(): void {
    this.taskForm = this.fb.group({
      title: ['', [Validators.required]],
      description: [''],
      status: [TaskStatus.Pending]
    });
  }

  async onSubmit(): Promise<void> {
    if (this.taskForm.invalid) {
      Object.keys(this.taskForm.controls).forEach(key => {
        this.taskForm.get(key)?.markAsTouched();
      });

      await Swal.fire({
        title: 'خطأ في البيانات',
        text: 'الرجاء التأكد من ملء جميع الحقول المطلوبة بشكل صحيح',
        icon: 'error',
        confirmButtonColor: '#dc3545',
        confirmButtonText: 'حسناً'
      });

      return;
    }

    try {
      this.taskService.addTask({
        title: this.taskForm.value.title,
        description: this.taskForm.value.description,
        status: this.taskForm.value.status
      });

      await Swal.fire({
        title: 'تم الحفظ!',
        text: 'تم إضافة المهمة بنجاح',
        icon: 'success',
        timer: 1500,
        showConfirmButton: false
      });

      this.taskForm.reset({
        title: '',
        description: '',
        status: TaskStatus.Pending
      });

      this.taskAdded.emit();

    } catch (error) {
      await Swal.fire({
        title: 'خطأ!',
        text: 'حدث خطأ أثناء إضافة المهمة',
        icon: 'error',
        confirmButtonColor: '#dc3545',
        confirmButtonText: 'حسناً'
      });
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.taskForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.taskForm.get(fieldName);
    if (!field || !field.errors) return '';

    if (field.errors['required']) {
      return 'هذا الحقل مطلوب';
    }

    return 'قيمة غير صحيحة';
  }

  get title() {
    return this.taskForm.get('title');
  }

  get description() {
    return this.taskForm.get('description');
  }

  get status() {
    return this.taskForm.get('status');
  }
}
