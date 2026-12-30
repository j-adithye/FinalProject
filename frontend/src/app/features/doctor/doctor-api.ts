import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { Auth } from '../../core/auth';
import { API_URL } from '../../env/apiurl';

export interface Appointment {
  id: number;
  patient: number;
  patient_name: string;
  appointment_time: string;
  reason: string;
}

export interface Catalog {
  medicines: { id: number; name: string; strength: string }[];
  tests: { id: number; test_name: string }[];
}

export interface Prescription {
  symptoms: string;
  diagnosis: string;
  notes: string;
  medicines: { medicine_name: string; strength: string; quantity_alloted: number }[];
  tests: { test_name: string }[];
}

@Service()
export class DoctorApi {
  private http = inject(HttpClient);
  private auth = inject(Auth);

  private base() {
    return `${API_URL}/doctor/${this.auth.userId()}/appointments/`;
  }

  today() {
    return this.http.get<Appointment[]>(this.base());
  }

  catalog() {
    return this.http.get<Catalog>(`${API_URL}/doctor/catalog/`);
  }

  prescription(id: number) {
    return this.http.get<Prescription>(`${this.base()}${id}/prescription/`);
  }

  prescribe(id: number, data: object) {
    return this.http.post<Prescription>(`${this.base()}${id}/prescription/`, data);
  }
}
