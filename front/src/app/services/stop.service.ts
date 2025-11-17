import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, tap, map } from 'rxjs';
import { StopI } from '../models/stop.models';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class StopService {
  private baseUrl = 'http://localhost:4000/api/stops';
  private stopSubject = new BehaviorSubject<StopI[]>([]);
  public stop$ = this.stopSubject.asObservable();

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

  getAllStops(): Observable<StopI[]> {
    return this.http
      .get<StopI[] | { data: StopI[] } | { stops: StopI[] }>(this.baseUrl, { headers: this.getHeaders() })
      .pipe(
        map((response) => {
          if (Array.isArray(response)) return response;
          const anyResp = response as any;
          if (Array.isArray(anyResp?.stops)) return anyResp.stops;
          if (Array.isArray(anyResp?.data)) return anyResp.data;
          if (Array.isArray(anyResp?.data?.data)) return anyResp.data.data;
          if (Array.isArray(anyResp?.rows)) return anyResp.rows;
          return [];
        }),
        tap((stops) => this.stopSubject.next(stops))
      );
  }

  getStopById(id: number): Observable<StopI> {
    return this.http.get<StopI>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  createStop(stop: StopI): Observable<StopI> {
    return this.http.post<StopI>(this.baseUrl, stop, { headers: this.getHeaders() });
  }

  updateStop(id: number, stop: StopI): Observable<StopI> {
    return this.http.put<StopI>(`${this.baseUrl}/${id}`, stop, { headers: this.getHeaders() });
  }

  deleteStop(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  deactivateStop(id: number): Observable<StopI> {
    return this.http.patch<StopI>(`${this.baseUrl}/${id}/deactivate`, {}, { headers: this.getHeaders() });
  }

  updateLocalStops(stops: StopI[]): void {
    this.stopSubject.next(stops);
  }

  refreshStops(): void {
    this.getAllStops().subscribe((stops) => this.stopSubject.next(stops));
  }
}
