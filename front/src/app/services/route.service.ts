import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, tap, map } from 'rxjs';
import { RouteI } from '../models/route.models';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class RouteService {
  private baseUrl = 'http://localhost:4000/api/routes';
  private routeSubject = new BehaviorSubject<RouteI[]>([]);
  public route$ = this.routeSubject.asObservable();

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


  getAllRoutes(): Observable<RouteI[]> {
    return this.http
      .get<RouteI[] | { data: RouteI[] } | { routes: RouteI[] }>(this.baseUrl, { headers: this.getHeaders() })
      .pipe(
        map((response) => {
          if (Array.isArray(response)) return response;
          // Soporta distintos envoltorios posibles del backend
          const anyResp = response as any;
          if (Array.isArray(anyResp?.routes)) return anyResp.routes;
          if (Array.isArray(anyResp?.data)) return anyResp.data;
          if (Array.isArray(anyResp?.data?.data)) return anyResp.data.data;
          if (Array.isArray(anyResp?.rows)) return anyResp.rows;
          return [];
        }),
        tap((bus) => this.routeSubject.next(bus))
      );
  }

  getRouteById(id: number): Observable<RouteI> {
    return this.http.get<RouteI>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  createRoute(client: RouteI): Observable<RouteI> {
    return this.http.post<RouteI>(this.baseUrl, client, { headers: this.getHeaders() });
  }

  updateRoute(id: number, route: RouteI): Observable<RouteI> {
    // Algunos backends solo exponen PUT para actualización completa
    return this.http.put<RouteI>(`${this.baseUrl}/${id}`, route, { headers: this.getHeaders() });
  }

  deleteroutet(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  // Marca el bus como inactivo usando el endpoint /:id/deactivate
  deleterouteLogic(id: number): Observable<RouteI> {
    return this.http.patch<RouteI>(`${this.baseUrl}/${id}/deactivate`, {}, { headers: this.getHeaders() });
  }

  // Método para actualizar el estado local de clientes
  updateLocalroute(Bus: RouteI[]): void {
    this.routeSubject.next(Bus);
  }

  refreshBus(): void {
    this.getAllRoutes().subscribe(Bus => {
      this.routeSubject.next(Bus);
    });
  }
}
