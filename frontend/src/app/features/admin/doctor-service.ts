import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { API_URL } from '../../env/apiurl';

export interface Doctor {
  doctor: number; // staff id, also the record's id
  start_time: string;
  end_time: string;
  consultation_fees: string;
  specialization: string;
  weekdays: number[];
}

@Service()
export class DoctorService {
  private http = inject(HttpClient);
  private url = `${API_URL}/admin/doctors/`;

  list() {
    return this.http.get<Doctor[]>(this.url);
  }

  create(data: Doctor) {
    return this.http.post<Doctor>(this.url, data);
  }

  update(data: Doctor) {
    return this.http.patch<Doctor>(`${this.url}${data.doctor}/`, data);
  }
}
