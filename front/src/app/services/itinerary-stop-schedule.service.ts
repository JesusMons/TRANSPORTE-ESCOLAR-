import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, tap, map } from 'rxjs';
import { ItineraryStopScheduleI } from '../models/itinerary-stop-schedule.models';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class ItineraryStopScheduleService {
  private baseUrl = 'http://localhost:4000/api/itinerary-stop-schedules';
  private scheduleSubject = new BehaviorSubject<ItineraryStopScheduleI[]>([]);
  public schedules$ = this.scheduleSubject.asObservable();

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

  getAll(): Observable<ItineraryStopScheduleI[]> {
    return this.http
      .get<
        ItineraryStopScheduleI[] |
        { data: ItineraryStopScheduleI[] } |
        { schedules: ItineraryStopScheduleI[] } |
        { itineraryStopSchedules: ItineraryStopScheduleI[] }
      >(
        this.baseUrl,
        { headers: this.getHeaders() }
      )
      .pipe(
        map((response) => {
          if (Array.isArray(response)) return response;
          const anyResp = response as any;
          if (Array.isArray(anyResp?.itineraryStopSchedules)) return anyResp.itineraryStopSchedules;
          if (Array.isArray(anyResp?.schedules)) return anyResp.schedules;
          if (Array.isArray(anyResp?.data)) return anyResp.data;
          if (Array.isArray(anyResp?.data?.data)) return anyResp.data.data;
          if (Array.isArray(anyResp?.rows)) return anyResp.rows;
          return [];
        }),
        tap((list) => this.scheduleSubject.next(list))
      );
  }

  getByIds(itineraryId: number, stopId: number): Observable<ItineraryStopScheduleI> {
    return this.http.get<ItineraryStopScheduleI>(`${this.baseUrl}/${itineraryId}/${stopId}`, { headers: this.getHeaders() });
  }

  create(body: ItineraryStopScheduleI): Observable<ItineraryStopScheduleI> {
    return this.http.post<ItineraryStopScheduleI>(this.baseUrl, body, { headers: this.getHeaders() });
  }

  update(itineraryId: number, stopId: number, body: Partial<ItineraryStopScheduleI>): Observable<ItineraryStopScheduleI> {
    return this.http.put<ItineraryStopScheduleI>(`${this.baseUrl}/${itineraryId}/${stopId}`, body, { headers: this.getHeaders() });
  }

  delete(itineraryId: number, stopId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${itineraryId}/${stopId}`, { headers: this.getHeaders() });
  }

  deactivate(itineraryId: number, stopId: number): Observable<ItineraryStopScheduleI> {
    return this.http.patch<ItineraryStopScheduleI>(`${this.baseUrl}/${itineraryId}/${stopId}/deactivate`, {}, { headers: this.getHeaders() });
  }

  updateLocal(list: ItineraryStopScheduleI[]): void {
    this.scheduleSubject.next(list);
  }

  refresh(): void {
    this.getAll().subscribe((list) => this.scheduleSubject.next(list));
  }
}
