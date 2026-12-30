// The HTTP client.
import { HttpClient } from '@angular/common/http';
// Service marker and DI helper.
import { Injectable, inject } from '@angular/core';
// What the component subscribes to.
import { Observable } from 'rxjs';
// The row type.
import { Billing, BillingListResponse } from '../models/billing.model';
import { API_URL } from '../../../env/apiurl';

const API = `${API_URL}/receptionist`;
// One instance for the whole app.
@Injectable({ providedIn: 'root' })
export class BillingService {
  // Injected client.
  private readonly http = inject(HttpClient);
  // Trailing slash required.
  private readonly url = `${API}/bills/`;
  pay(id: number, data: { mode: string; reference_no: string }) {
    return this.http.post(`${this.url}${id}/pay/`, data);
  }
  // GET all bills, newest first (ordering is done by the backend).
  list(): Observable<BillingListResponse> {
    // The interceptor supplies the auth header.
    return this.http.get<BillingListResponse>(this.url);
  }
}
