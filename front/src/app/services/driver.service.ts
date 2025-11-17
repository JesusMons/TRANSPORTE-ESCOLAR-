import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, tap, map } from 'rxjs';
import { DriverI } from '../models/driver.models';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class DriverService {
  private baseUrl = 'http://localhost:4000/api/drivers';
  private driverSubject = new BehaviorSubject<DriverI[]>([]);
  public driver$ = this.driverSubject.asObservable();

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

  getAllDrivers(): Observable<DriverI[]> {
    return this.http
      .get<DriverI[] | { data: DriverI[] } | { drivers: DriverI[] }>(this.baseUrl, { headers: this.getHeaders() })
      .pipe(
        map((response) => {
          if (Array.isArray(response)) return response;
          const anyResp = response as any;
          if (Array.isArray(anyResp?.drivers)) return anyResp.drivers;
          if (Array.isArray(anyResp?.data)) return anyResp.data;
          if (Array.isArray(anyResp?.data?.data)) return anyResp.data.data;
          if (Array.isArray(anyResp?.rows)) return anyResp.rows;
          return [];
        }),
        tap((drivers) => this.driverSubject.next(drivers))
      );
  }

  getDriverById(id: number): Observable<DriverI> {
    return this.http.get<DriverI>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  createDriver(driver: DriverI): Observable<DriverI> {
    return this.http.post<DriverI>(this.baseUrl, driver, { headers: this.getHeaders() });
  }

  updateDriver(id: number, driver: DriverI): Observable<DriverI> {
    return this.http.put<DriverI>(`${this.baseUrl}/${id}`, driver, { headers: this.getHeaders() });
  }

  deleteDriver(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  deactivateDriver(id: number): Observable<DriverI> {
    return this.http.patch<DriverI>(`${this.baseUrl}/${id}/deactivate`, {}, { headers: this.getHeaders() });
  }

  updateLocalDrivers(drivers: DriverI[]): void {
    this.driverSubject.next(drivers);
  }

  refreshDrivers(): void {
    this.getAllDrivers().subscribe((drivers) => this.driverSubject.next(drivers));
  }
}
