import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, tap, map } from 'rxjs';
import { RouteStopI } from '../models/route-stop.models';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class RouteStopService {
  private baseUrl = 'http://localhost:4000/api/route-stops';
  private routeStopSubject = new BehaviorSubject<RouteStopI[]>([]);
  public routeStops$ = this.routeStopSubject.asObservable();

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

  getAllRouteStops(): Observable<RouteStopI[]> {
    return this.http
      .get<RouteStopI[] | { data: RouteStopI[] } | { routeStops: RouteStopI[] }>(this.baseUrl, { headers: this.getHeaders() })
      .pipe(
        map((response) => {
          if (Array.isArray(response)) return response;
          const anyResp = response as any;
          if (Array.isArray(anyResp?.routeStops)) return anyResp.routeStops;
          if (Array.isArray(anyResp?.data)) return anyResp.data;
          if (Array.isArray(anyResp?.data?.data)) return anyResp.data.data;
          if (Array.isArray(anyResp?.rows)) return anyResp.rows;
          return [];
        }),
        tap((list) => this.routeStopSubject.next(list))
      );
  }

  getRouteStop(routeId: number, stopId: number): Observable<RouteStopI> {
    return this.http.get<RouteStopI>(`${this.baseUrl}/${routeId}/${stopId}`, { headers: this.getHeaders() });
  }

  createRouteStop(body: RouteStopI): Observable<RouteStopI> {
    return this.http.post<RouteStopI>(this.baseUrl, body, { headers: this.getHeaders() });
  }

  updateRouteStop(routeId: number, stopId: number, body: Partial<RouteStopI>): Observable<RouteStopI> {
    return this.http.put<RouteStopI>(`${this.baseUrl}/${routeId}/${stopId}`, body, { headers: this.getHeaders() });
  }

  deleteRouteStop(routeId: number, stopId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${routeId}/${stopId}`, { headers: this.getHeaders() });
  }

  deactivateRouteStop(routeId: number, stopId: number): Observable<RouteStopI> {
    return this.http.patch<RouteStopI>(`${this.baseUrl}/${routeId}/${stopId}/deactivate`, {}, { headers: this.getHeaders() });
  }

  updateLocalRouteStops(list: RouteStopI[]): void {
    this.routeStopSubject.next(list);
  }

  refreshRouteStops(): void {
    this.getAllRouteStops().subscribe((list) => this.routeStopSubject.next(list));
  }
}
