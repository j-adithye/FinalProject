// HttpClient makes the request, HttpParams builds the query string.
import { HttpClient, HttpParams } from '@angular/common/http';
// Injectable marks the service, inject() gets dependencies.
import { Injectable, inject } from '@angular/core';
// What the component subscribes to.
import { Observable } from 'rxjs';
// Response types from the model file.
import { DoctorListResponse } from '../models/doctor.model';
import { API_URL } from '../../../env/apiurl';

const API = `${API_URL}/receptionist`;
// One shared instance across the app.
@Injectable({ providedIn: 'root' })
export class DoctorService {
  // Injected HTTP client.
  private readonly http = inject(HttpClient);
  // Base route, trailing slash required.
  private readonly url = `${API}/doctors/`;

  // GET the doctor list, optionally filtered by name or specialization.
  list(search = ''): Observable<DoctorListResponse> {
    // Empty query string to start.
    let params = new HttpParams();
    // Add the term only when the user typed one.
    if (search) params = params.set('search', search);
    // Auth header is added by the interceptor, not here.
    return this.http.get<DoctorListResponse>(this.url, { params });
  }
}
