import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  LabRequest,
  LabResult,
  LabResultCreate,
} from './lab.models';

@Injectable({
  providedIn: 'root',
})
export class LabService {
  private http = inject(HttpClient);

  private readonly apiUrl = '/api/lab/';

  // Get lab requests for a selected date
  getRequests(date?: string): Observable<LabRequest[]> {
    const url = date
      ? `${this.apiUrl}requests/?date=${date}`
      : `${this.apiUrl}requests/`;

    return this.http.get<LabRequest[]>(url);
  }

  // Mark a pending request as issued
  issueRequest(id: number): Observable<unknown> {
    return this.http.patch(
      `${this.apiUrl}requests/${id}/issue/`,
      {}
    );
  }

  // Get results submitted by the logged-in technician
  getResults(): Observable<LabResult[]> {
    return this.http.get<LabResult[]>(
      `${this.apiUrl}results/`
    );
  }

  // Submit a new lab result
  submitResult(data: LabResultCreate): Observable<LabResult> {
    return this.http.post<LabResult>(
      `${this.apiUrl}results/`,
      data
    );
  }

  // Update an existing lab result
  updateResult(
    id: number,
    data: Partial<LabResultCreate>
  ): Observable<LabResult> {
    return this.http.patch<LabResult>(
      `${this.apiUrl}results/${id}/`,
      data
    );
  }
}