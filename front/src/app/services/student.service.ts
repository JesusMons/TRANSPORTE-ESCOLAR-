import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, tap, map } from 'rxjs';
import { StudentI } from '../models/student.models';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class StudentService {
  private baseUrl = 'http://localhost:4000/api/students';
  private studentSubject = new BehaviorSubject<StudentI[]>([]);
  public students$ = this.studentSubject.asObservable();

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  private getHeaders(): HttpHeaders {
    let headers = new HttpHeaders();
    const token = this.authService.getToken();
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  }

  getAllStudents(): Observable<StudentI[]> {
    return this.http
      .get<StudentI[] | { data: StudentI[] } | { students: StudentI[] }>(this.baseUrl, { headers: this.getHeaders() })
      .pipe(
        map((response) => {
          if (Array.isArray(response)) return response;
          const anyResp = response as any;
          if (Array.isArray(anyResp?.students)) return anyResp.students;
          if (Array.isArray(anyResp?.data)) return anyResp.data;
          if (Array.isArray(anyResp?.data?.data)) return anyResp.data.data;
          if (Array.isArray(anyResp?.rows)) return anyResp.rows;
          return [];
        }),
        tap((students) => this.studentSubject.next(students))
      );
  }

  getStudentById(id: number): Observable<StudentI> {
    return this.http.get<StudentI>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  createStudent(student: StudentI): Observable<StudentI> {
    return this.http.post<StudentI>(this.baseUrl, student, { headers: this.getHeaders() });
  }

  updateStudent(id: number, student: StudentI): Observable<StudentI> {
    return this.http.put<StudentI>(`${this.baseUrl}/${id}`, student, { headers: this.getHeaders() });
  }

  deleteStudent(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  deactivateStudent(id: number): Observable<StudentI> {
    return this.http.patch<StudentI>(`${this.baseUrl}/${id}/deactivate`, {}, { headers: this.getHeaders() });
  }

  updateLocalStudents(students: StudentI[]): void {
    this.studentSubject.next(students);
  }

  refreshStudents(): void {
    this.getAllStudents().subscribe((students) => this.studentSubject.next(students));
  }
}
