import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, tap, map } from 'rxjs';
import { ItineraryI } from '../models/itinerary.models';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class ItineraryService {
  private baseUrl = 'http://localhost:4000/api/itineraries';
  private itinerarySubject = new BehaviorSubject<ItineraryI[]>([]);
  public itineraries$ = this.itinerarySubject.asObservable();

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

  getAllItineraries(): Observable<ItineraryI[]> {
    return this.http
      .get<ItineraryI[] | { data: ItineraryI[] } | { itineraries: ItineraryI[] }>(this.baseUrl, { headers: this.getHeaders() })
      .pipe(
        map((response) => {
          if (Array.isArray(response)) return response;
          const anyResp = response as any;
          if (Array.isArray(anyResp?.itineraries)) return anyResp.itineraries;
          if (Array.isArray(anyResp?.data)) return anyResp.data;
          if (Array.isArray(anyResp?.data?.data)) return anyResp.data.data;
          if (Array.isArray(anyResp?.rows)) return anyResp.rows;
          return [];
        }),
        tap((it) => this.itinerarySubject.next(it))
      );
  }

  getItineraryById(id: number): Observable<ItineraryI> {
    return this.http.get<ItineraryI>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  createItinerary(body: ItineraryI): Observable<ItineraryI> {
    return this.http.post<ItineraryI>(this.baseUrl, body, { headers: this.getHeaders() });
  }

  updateItinerary(id: number, body: ItineraryI): Observable<ItineraryI> {
    return this.http.put<ItineraryI>(`${this.baseUrl}/${id}`, body, { headers: this.getHeaders() });
  }

  deleteItinerary(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  deactivateItinerary(id: number): Observable<ItineraryI> {
    return this.http.patch<ItineraryI>(`${this.baseUrl}/${id}/deactivate`, {}, { headers: this.getHeaders() });
  }

  updateLocalItineraries(list: ItineraryI[]): void {
    this.itinerarySubject.next(list);
  }

  refreshItineraries(): void {
    this.getAllItineraries().subscribe((list) => this.itinerarySubject.next(list));
  }
}
