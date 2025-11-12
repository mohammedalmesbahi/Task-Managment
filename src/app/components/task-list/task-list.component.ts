import { Component, OnInit, OnDestroy, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import { TaskService } from '../../services/task.service';
import { Task, TaskStatus } from '../../models/task.model';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './task-list.component.html',
  styleUrls: ['./task-list.component.css']
})
export class TaskListComponent implements OnInit, OnDestroy {
  @Output() addTaskClicked = new EventEmitter<void>();
  tasks: Task[] = [];
  filteredTasks: Task[] = [];
  selectedFilter: TaskStatus | 'All' = 'All';
  TaskStatus = TaskStatus;
  
  statistics = {
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0
  };

  private destroy$ = new Subject<void>();

  constructor(private taskService: TaskService) {}

  ngOnInit(): void {
    this.loadTasks();
    this.loadStatistics();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadTasks(): void {
    this.taskService.getAllTasks()
      .pipe(takeUntil(this.destroy$))
     .subscribe((tasks: Task[]) => {
        this.tasks = tasks;
        this.applyFilter();
      });
  }

  loadStatistics(): void {
    this.taskService.getTasksStatistics()
      .pipe(takeUntil(this.destroy$))
      .subscribe((stats) => {
        this.statistics = stats;
      });
  }

  applyFilter(): void {
    if (this.selectedFilter === 'All') {
      this.filteredTasks = this.tasks;
    } else {
      this.filteredTasks = this.tasks.filter(
        task => task.status === this.selectedFilter
      );
    }
  }

  onFilterChange(filter: TaskStatus | 'All'): void {
    this.selectedFilter = filter;
    this.applyFilter();
  }

  async updateStatus(task: Task, newStatus: TaskStatus): Promise<void> {
    const result = await Swal.fire({
      title: 'تأكيد التحديث',
      text: `هل تريد تغيير حالة المهمة "${task.title}" إلى "${newStatus}"؟`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#00B96F',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'نعم، قم بالتحديث',
      cancelButtonText: 'إلغاء'
    });

    if (result.isConfirmed) {
      this.taskService.updateTaskStatus(task.id, newStatus);
      
      Swal.fire({
        title: 'تم التحديث!',
        text: 'تم تحديث حالة المهمة بنجاح',
        icon: 'success',
        timer: 2000,
        showConfirmButton: false
      });
    }
  }

  async deleteTask(task: Task): Promise<void> {
    const result = await Swal.fire({
      title: 'هل أنت متأكد؟',
      text: `سيتم حذف المهمة "${task.title}" نهائياً`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'نعم، احذف',
      cancelButtonText: 'إلغاء'
    });

    if (result.isConfirmed) {
      this.taskService.deleteTask(task.id);
      
      Swal.fire({
        title: 'تم الحذف!',
        text: 'تم حذف المهمة بنجاح',
        icon: 'success',
        timer: 2000,
        showConfirmButton: false
      });
    }
  }

  getStatusBadgeClass(status: TaskStatus): string {
    switch (status) {
      case TaskStatus.Pending:
        return 'badge bg-warning text-dark';
      case TaskStatus.InProgress:
        return 'badge bg-primary';
      case TaskStatus.Completed:
        return 'badge bg-success';
      default:
        return 'badge bg-secondary';
    }
  }

  canMarkInProgress(task: Task): boolean {
    return task.status === TaskStatus.Pending;
  }

  canMarkCompleted(task: Task): boolean {
    return task.status === TaskStatus.Pending || 
           task.status === TaskStatus.InProgress;
  }

  onAddTask(): void {
    this.addTaskClicked.emit();
  }
}
