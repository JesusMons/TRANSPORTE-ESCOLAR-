import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, tap, map } from 'rxjs';
import { MaintenanceI } from '../models/maintenance.models';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class MaintenanceService {
  private baseUrl = 'http://localhost:4000/api/maintenances';
  private maintenanceSubject = new BehaviorSubject<MaintenanceI[]>([]);
  public maintenances$ = this.maintenanceSubject.asObservable();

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

  getAllMaintenances(): Observable<MaintenanceI[]> {
    return this.http
      .get<MaintenanceI[] | { data: MaintenanceI[] } | { maintenances: MaintenanceI[] }>(this.baseUrl, { headers: this.getHeaders() })
      .pipe(
        map((response) => {
          if (Array.isArray(response)) return response;
          const anyResp = response as any;
          if (Array.isArray(anyResp?.maintenances)) return anyResp.maintenances;
          if (Array.isArray(anyResp?.data)) return anyResp.data;
          if (Array.isArray(anyResp?.data?.data)) return anyResp.data.data;
          if (Array.isArray(anyResp?.rows)) return anyResp.rows;
          return [];
        }),
        tap((list) => this.maintenanceSubject.next(list))
      );
  }

  getMaintenanceById(id: number): Observable<MaintenanceI> {
    return this.http.get<MaintenanceI>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  createMaintenance(body: MaintenanceI): Observable<MaintenanceI> {
    return this.http.post<MaintenanceI>(this.baseUrl, body, { headers: this.getHeaders() });
  }

  updateMaintenance(id: number, body: MaintenanceI): Observable<MaintenanceI> {
    return this.http.put<MaintenanceI>(`${this.baseUrl}/${id}`, body, { headers: this.getHeaders() });
  }

  deleteMaintenance(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  deactivateMaintenance(id: number): Observable<MaintenanceI> {
    return this.http.patch<MaintenanceI>(`${this.baseUrl}/${id}/deactivate`, {}, { headers: this.getHeaders() });
  }

  updateLocal(list: MaintenanceI[]): void {
    this.maintenanceSubject.next(list);
  }

  refresh(): void {
    this.getAllMaintenances().subscribe((list) => this.maintenanceSubject.next(list));
  }
}
