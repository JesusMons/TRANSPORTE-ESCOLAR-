import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, tap, map } from 'rxjs';
import { RouteAssignmentI } from '../models/route-assignment.models';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class RouteAssignmentService {
  private baseUrl = 'http://localhost:4000/api/route-assignments';
  private assignmentsSubject = new BehaviorSubject<RouteAssignmentI[]>([]);
  public assignments$ = this.assignmentsSubject.asObservable();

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

  getAllAssignments(): Observable<RouteAssignmentI[]> {
    return this.http
      .get<RouteAssignmentI[] | { data: RouteAssignmentI[] } | { routeAssignments: RouteAssignmentI[] }>(this.baseUrl, { headers: this.getHeaders() })
      .pipe(
        map((response) => {
          if (Array.isArray(response)) return response;
          const anyResp = response as any;
          if (Array.isArray(anyResp?.routeAssignments)) return anyResp.routeAssignments;
          if (Array.isArray(anyResp?.data)) return anyResp.data;
          if (Array.isArray(anyResp?.data?.data)) return anyResp.data.data;
          if (Array.isArray(anyResp?.rows)) return anyResp.rows;
          return [];
        }),
        tap((assignments) => this.assignmentsSubject.next(assignments))
      );
  }

  getAssignmentById(id: number): Observable<RouteAssignmentI> {
    return this.http.get<RouteAssignmentI>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  createAssignment(body: RouteAssignmentI): Observable<RouteAssignmentI> {
    return this.http.post<RouteAssignmentI>(this.baseUrl, body, { headers: this.getHeaders() });
  }

  updateAssignment(id: number, body: RouteAssignmentI): Observable<RouteAssignmentI> {
    return this.http.put<RouteAssignmentI>(`${this.baseUrl}/${id}`, body, { headers: this.getHeaders() });
  }

  deleteAssignment(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  deactivateAssignment(id: number): Observable<RouteAssignmentI> {
    return this.http.patch<RouteAssignmentI>(`${this.baseUrl}/${id}/deactivate`, {}, { headers: this.getHeaders() });
  }

  updateLocalAssignments(assignments: RouteAssignmentI[]): void {
    this.assignmentsSubject.next(assignments);
  }

  refreshAssignments(): void {
    this.getAllAssignments().subscribe((assignments) => this.assignmentsSubject.next(assignments));
  }
}
