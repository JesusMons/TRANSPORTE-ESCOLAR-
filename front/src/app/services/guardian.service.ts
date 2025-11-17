import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, tap, map } from 'rxjs';
import { GuardianI } from '../models/guardian.models';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class GuardianService {
  private baseUrl = 'http://localhost:4000/api/guardians';
  private guardiansSubject = new BehaviorSubject<GuardianI[]>([]);
  public guardians$ = this.guardiansSubject.asObservable();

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

  getAllGuardians(): Observable<GuardianI[]> {
    return this.http
      .get<GuardianI[] | { data: GuardianI[] } | { guardians: GuardianI[] }>(this.baseUrl, { headers: this.getHeaders() })
      .pipe(
        map((response) => {
          if (Array.isArray(response)) return response;
          const anyResp = response as any;
          if (Array.isArray(anyResp?.guardians)) return anyResp.guardians;
          if (Array.isArray(anyResp?.data)) return anyResp.data;
          if (Array.isArray(anyResp?.data?.data)) return anyResp.data.data;
          if (Array.isArray(anyResp?.rows)) return anyResp.rows;
          return [];
        }),
        tap((guardians) => this.guardiansSubject.next(guardians))
      );
  }

  getGuardianById(id: number): Observable<GuardianI> {
    return this.http.get<GuardianI>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  createGuardian(guardian: GuardianI): Observable<GuardianI> {
    return this.http.post<GuardianI>(this.baseUrl, guardian, { headers: this.getHeaders() });
  }

  updateGuardian(id: number, guardian: GuardianI): Observable<GuardianI> {
    return this.http.put<GuardianI>(`${this.baseUrl}/${id}`, guardian, { headers: this.getHeaders() });
  }

  deleteGuardian(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  deactivateGuardian(id: number): Observable<GuardianI> {
    return this.http.patch<GuardianI>(`${this.baseUrl}/${id}/deactivate`, {}, { headers: this.getHeaders() });
  }

  updateLocalGuardians(guardians: GuardianI[]): void {
    this.guardiansSubject.next(guardians);
  }

  refreshGuardians(): void {
    this.getAllGuardians().subscribe((guardians) => this.guardiansSubject.next(guardians));
  }
}
