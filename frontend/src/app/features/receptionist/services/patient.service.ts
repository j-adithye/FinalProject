// HttpClient makes the requests, HttpParams builds query strings.
import { HttpClient, HttpParams } from '@angular/common/http';
// Injectable marks this as a service, inject() gets dependencies.
import { Injectable, inject } from '@angular/core';
// Observable is what the subscribe() calls in the component consume.
import { Observable } from 'rxjs';
// The response types defined in the model file.
import { Patient, PatientCreateResponse, PatientListResponse } from '../models/patient.model';
import { API_URL } from '../../../env/apiurl';

const API = `${API_URL}/receptionist`;

// Available app-wide, so any component can inject it.
@Injectable({ providedIn: 'root' })
export class PatientService {
  // The HTTP client, injected without a constructor.
  private readonly http = inject(HttpClient);
  // Every route ends in a slash, per the team rules.
  private readonly url = `${API}/patients/`;

  // GET the patient list, optionally filtered.
  list(search = '', includeInactive = false): Observable<PatientListResponse> {
    // Start with an empty query string.
    let params = new HttpParams();
    // Add the search term only when one was typed.
    if (search) params = params.set('search', search);
    // Ask for disabled patients only when wanted.
    if (includeInactive) params = params.set('include_inactive', 'true');
    // The interceptor adds the auth header, so it is not set here.
    return this.http.get<PatientListResponse>(this.url, { params });
  }

  // POST a new patient.
  create(body: Partial<Patient>): Observable<PatientCreateResponse> {
    // The backend serializer rejects unknown fields, so callers send only its fields.
    return this.http.post<PatientCreateResponse>(this.url, body);
  }

  // PATCH phone and/or address on an existing patient.
  updatePhoneAddress(id: number, body: { phone?: string; address?: string }): Observable<Patient> {
    // The id is appended to the base URL, keeping the trailing slash.
    return this.http.patch<Patient>(`${this.url}${id}/`, body);
  }

  // POST the disable action for one patient.
  disable(id: number): Observable<{ detail: string }> {
    // The extra action segment comes from the backend router.
    return this.http.post<{ detail: string }>(`${this.url}${id}/disable/`, {});
  }
}
