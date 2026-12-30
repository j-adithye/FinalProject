// Client and query builder.
import { HttpClient, HttpParams } from '@angular/common/http';
// Service marker and DI helper.
import { Injectable, inject } from '@angular/core';
// Observable returned to the component.
import { Observable } from 'rxjs';
// Response types.
import {
  Appointment,
  AppointmentCreateResponse,
  AppointmentListResponse,
} from '../models/appointment.model';
import { API_URL } from '../../../env/apiurl';

const API = `${API_URL}/receptionist`;
// App-wide singleton.
@Injectable({ providedIn: 'root' })
export class AppointmentService {
  // Injected HTTP client.
  private readonly http = inject(HttpClient);
  // Trailing slash is required by the team rules.
  private readonly url = `${API}/appointments/`;

  // GET the appointment list.
  list(params?: { patient?: number; doctor?: number }): Observable<AppointmentListResponse> {
    // Start with an empty query string.
    let query = new HttpParams();
    // Optional filters, applied only when given.
    if (params?.patient) query = query.set('patient', params.patient);
    if (params?.doctor) query = query.set('doctor', params.doctor);
    // The interceptor adds the auth header.
    return this.http.get<AppointmentListResponse>(this.url, { params: query });
  }

  // POST a new appointment.
  create(body: Partial<Appointment>): Observable<AppointmentCreateResponse> {
    // Only serializer fields are sent.
    return this.http.post<AppointmentCreateResponse>(this.url, body);
  }

  // PATCH an appointment to a new date and time.
  reschedule(
    id: number,
    body: { appointment_date: string; appointment_time: string },
  ): Observable<{ message: string }> {
    // The extra action segment comes from the backend router.
    return this.http.patch<{ message: string }>(`${this.url}${id}/reschedule/`, body);
  }

  // POST generate-bill for one appointment.
  generateBill(id: number): Observable<{ message: string; bill_id: number; grand_total: string }> {
    // Returns the bill id and total.
    return this.http.post<{ message: string; bill_id: number; grand_total: string }>(
      `${this.url}${id}/generate-bill/`,
      {},
    );
  }
}
