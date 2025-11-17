import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, tap, map } from 'rxjs';
import { AssistanceI } from '../models/assistance.models';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class AssistanceService {
  private baseUrl = 'http://localhost:4000/api/assistances';
  private assistanceSubject = new BehaviorSubject<AssistanceI[]>([]);
  public assistances$ = this.assistanceSubject.asObservable();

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

  getAllAssistances(): Observable<AssistanceI[]> {
    return this.http
      .get<AssistanceI[] | { data: AssistanceI[] } | { assistances: AssistanceI[] }>(this.baseUrl, { headers: this.getHeaders() })
      .pipe(
        map((response) => {
          if (Array.isArray(response)) return response;
          const anyResp = response as any;
          if (Array.isArray(anyResp?.assistances)) return anyResp.assistances;
          if (Array.isArray(anyResp?.data)) return anyResp.data;
          if (Array.isArray(anyResp?.data?.data)) return anyResp.data.data;
          if (Array.isArray(anyResp?.rows)) return anyResp.rows;
          return [];
        }),
        tap((assistances) => this.assistanceSubject.next(assistances))
      );
  }

  getAssistanceById(id: number): Observable<AssistanceI> {
    return this.http.get<AssistanceI>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  createAssistance(body: AssistanceI): Observable<AssistanceI> {
    return this.http.post<AssistanceI>(this.baseUrl, body, { headers: this.getHeaders() });
  }

  updateAssistance(id: number, body: AssistanceI): Observable<AssistanceI> {
    return this.http.put<AssistanceI>(`${this.baseUrl}/${id}`, body, { headers: this.getHeaders() });
  }

  deleteAssistance(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  deactivateAssistance(id: number): Observable<AssistanceI> {
    return this.http.patch<AssistanceI>(`${this.baseUrl}/${id}/deactivate`, {}, { headers: this.getHeaders() });
  }

  updateLocalAssistances(list: AssistanceI[]): void {
    this.assistanceSubject.next(list);
  }

  refreshAssistances(): void {
    this.getAllAssistances().subscribe((list) => this.assistanceSubject.next(list));
  }
}
