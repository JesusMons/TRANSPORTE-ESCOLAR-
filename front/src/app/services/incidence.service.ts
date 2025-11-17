import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, tap, map } from 'rxjs';
import { IncidenceI } from '../models/incidence.models';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class IncidenceService {
  private baseUrl = 'http://localhost:4000/api/incidences';
  private incidenceSubject = new BehaviorSubject<IncidenceI[]>([]);
  public incidences$ = this.incidenceSubject.asObservable();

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

  getAllIncidences(): Observable<IncidenceI[]> {
    return this.http
      .get<IncidenceI[] | { data: IncidenceI[] } | { incidences: IncidenceI[] }>(this.baseUrl, { headers: this.getHeaders() })
      .pipe(
        map((response) => {
          if (Array.isArray(response)) return response;
          const anyResp = response as any;
          if (Array.isArray(anyResp?.incidences)) return anyResp.incidences;
          if (Array.isArray(anyResp?.data)) return anyResp.data;
          if (Array.isArray(anyResp?.data?.data)) return anyResp.data.data;
          if (Array.isArray(anyResp?.rows)) return anyResp.rows;
          return [];
        }),
        tap((incidences) => this.incidenceSubject.next(incidences))
      );
  }

  getIncidenceById(id: number): Observable<IncidenceI> {
    return this.http.get<IncidenceI>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  createIncidence(body: IncidenceI): Observable<IncidenceI> {
    return this.http.post<IncidenceI>(this.baseUrl, body, { headers: this.getHeaders() });
  }

  updateIncidence(id: number, body: IncidenceI): Observable<IncidenceI> {
    return this.http.put<IncidenceI>(`${this.baseUrl}/${id}`, body, { headers: this.getHeaders() });
  }

  deleteIncidence(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  deactivateIncidence(id: number): Observable<IncidenceI> {
    return this.http.patch<IncidenceI>(`${this.baseUrl}/${id}/deactivate`, {}, { headers: this.getHeaders() });
  }

  updateLocalIncidences(list: IncidenceI[]): void {
    this.incidenceSubject.next(list);
  }

  refreshIncidences(): void {
    this.getAllIncidences().subscribe((list) => this.incidenceSubject.next(list));
  }
}
