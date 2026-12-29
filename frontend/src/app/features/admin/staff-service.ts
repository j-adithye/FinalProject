import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { API_URL } from '../../env/apiurl';

export interface Staff {
  id: number;
  username: string;
  email: string;
  full_name: string;
  dob: string;
  phone: string;
  gender: string;
  address: string;
  doj: string;
  salary: string;
  is_active: boolean;
  roleid: number;
}

export type StaffPayload = Partial<Omit<Staff, 'id'>> & { password?: string };

@Service()
export class StaffService {
  private http = inject(HttpClient);
  private url = `${API_URL}/admin/staffs/`;

  list() {
    return this.http.get<Staff[]>(this.url);
  }

  create(data: StaffPayload) {
    return this.http.post<Staff>(this.url, data);
  }

  update(id: number, data: StaffPayload) {
    return this.http.patch<Staff>(`${this.url}${id}/`, data);
  }
}
