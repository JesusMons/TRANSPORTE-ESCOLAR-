import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, tap, map } from 'rxjs';
import { BusI } from '../models/bus.models';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class BusService {
  private baseUrl = 'http://localhost:4000/api/buses';
  private clientsSubject = new BehaviorSubject<BusI[]>([]);
  public clients$ = this.clientsSubject.asObservable();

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


  getAllBus(): Observable<BusI[]> {
    return this.http
      .get<BusI[] | { data: BusI[] } | { buses: BusI[] }>(this.baseUrl, { headers: this.getHeaders() })
      .pipe(
        map((response) => {
          if (Array.isArray(response)) return response;
          // Soporta distintos envoltorios posibles del backend
          const anyResp = response as any;
          if (Array.isArray(anyResp?.buses)) return anyResp.buses;
          if (Array.isArray(anyResp?.data)) return anyResp.data;
          if (Array.isArray(anyResp?.data?.data)) return anyResp.data.data;
          if (Array.isArray(anyResp?.rows)) return anyResp.rows;
          return [];
        }),
        tap((bus) => this.clientsSubject.next(bus))
      );
  }

  getBusById(id: number): Observable<BusI> {
    return this.http.get<BusI>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  createBus(client: BusI): Observable<BusI> {
    return this.http.post<BusI>(this.baseUrl, client, { headers: this.getHeaders() });
  }

  updateBus(id: number, client: BusI): Observable<BusI> {
    // Algunos backends solo exponen PUT para actualización completa
    return this.http.put<BusI>(`${this.baseUrl}/${id}`, client, { headers: this.getHeaders() });
  }

  deleteBust(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  // Marca el bus como inactivo usando el endpoint /:id/deactivate
  deleteBusLogic(id: number): Observable<BusI> {
    return this.http.patch<BusI>(`${this.baseUrl}/${id}/deactivate`, {}, { headers: this.getHeaders() });
  }

  // Método para actualizar el estado local de clientes
  updateLocalBus(Bus: BusI[]): void {
    this.clientsSubject.next(Bus);
  }

  refreshBus(): void {
    this.getAllBus().subscribe(Bus => {
      this.clientsSubject.next(Bus);
    });
  }
}
