import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { map, distinctUntilChanged } from 'rxjs/operators';
import { Task, TaskStatus } from '../models/task.model';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private tasksSubject = new BehaviorSubject<Task[]>([]);
  private nextId = 1;

  public tasks$: Observable<Task[]> = this.tasksSubject.asObservable();

  constructor() {
    this.initializeSampleData();
  }

  private initializeSampleData(): void {
    const sampleTasks: Task[] = [
      {
        id: this.nextId++,
        title: 'تصميم واجهة المستخدم',
        description: 'تصميم واجهة المستخدم للتطبيق الجديد',
        status: TaskStatus.InProgress
      },
      {
        id: this.nextId++,
        title: 'كتابة الوثائق',
        description: 'كتابة وثائق المشروع الفنية',
        status: TaskStatus.Pending
      },
      {
        id: this.nextId++,
        title: 'مراجعة الكود',
        description: 'مراجعة كود المشروع والتأكد من الجودة',
        status: TaskStatus.Completed
      }
    ];
    this.tasksSubject.next(sampleTasks);
  }

  getAllTasks(): Observable<Task[]> {
    return this.tasks$;
  }

  getTasksByStatus(status: TaskStatus | 'All'): Observable<Task[]> {
    return this.tasks$.pipe(
      map(tasks => {
        if (status === 'All') {
          return tasks;
        }
        return tasks.filter(task => task.status === status);
      }),
      distinctUntilChanged()
    );
  }

  addTask(task: Omit<Task, 'id'>): void {
    const currentTasks = this.tasksSubject.value;
    const newTask: Task = {
      ...task,
      id: this.nextId++
    };
    this.tasksSubject.next([...currentTasks, newTask]);
  }

  updateTaskStatus(taskId: number, newStatus: TaskStatus): void {
    const currentTasks = this.tasksSubject.value;
    const updatedTasks = currentTasks.map(task =>
      task.id === taskId ? { ...task, status: newStatus } : task
    );
    this.tasksSubject.next(updatedTasks);
  }

  deleteTask(taskId: number): void {
    const currentTasks = this.tasksSubject.value;
    const filteredTasks = currentTasks.filter(task => task.id !== taskId);
    this.tasksSubject.next(filteredTasks);
  }

  getTaskById(taskId: number): Observable<Task | undefined> {
    return this.tasks$.pipe(
      map(tasks => tasks.find(task => task.id === taskId)),
      distinctUntilChanged()
    );
  }

  getTasksStatistics(): Observable<{
    total: number;
    pending: number;
    inProgress: number;
    completed: number;
  }> {
    return this.tasks$.pipe(
      map(tasks => ({
        total: tasks.length,
        pending: tasks.filter(t => t.status === TaskStatus.Pending).length,
        inProgress: tasks.filter(t => t.status === TaskStatus.InProgress).length,
        completed: tasks.filter(t => t.status === TaskStatus.Completed).length
      })),
      distinctUntilChanged()
    );
  }
}
