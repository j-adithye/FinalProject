import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';
import { API_URL } from '../../env/apiurl';

const API = `${API_URL}/pharmacist`;
export interface Medicine {
  id: number;
  name: string;
  generic_name: string;
  company_name: string;
  stock_left: number;
  unit_price: string;
  is_active: boolean;
}
export interface Line {
  id: number;
  prescription_id: number;
  patient_name: string;
  doctor_name: string;
  medicine_name: string;
  quantity_required: number;
  current_stock: number;
  total: string;
  status: string;
}
export type NewMedicine = Pick<Medicine, 'name' | 'generic_name' | 'company_name' | 'unit_price'>;

@Injectable({ providedIn: 'root' })
export class PharmacistService {
  private http = inject(HttpClient);

  medicines(search: string, inactive: boolean) {
    return this.http
      .get<Medicine[]>(`${API}/medicines/`, { params: { search, include_inactive: inactive } })
      .pipe(
        map((list) =>
          list.map((m) => ({
            ...m,
            price: `₹${m.unit_price}`,
            state: m.is_active ? 'Active' : 'Disabled',
          })),
        ),
      );
  }
  add(medicine: NewMedicine) {
    return this.http.post<Medicine>(`${API}/medicines/`, medicine);
  }
  addStock(id: number, quantity: number) {
    return this.http.post<Medicine>(`${API}/medicines/${id}/add-stock/`, { quantity });
  }
  disable(id: number) {
    return this.http.delete(`${API}/medicines/${id}/`);
  }
  enable(id: number) {
    return this.http.post(`${API}/medicines/${id}/enable/`, {});
  }
  lines(status: string) {
    return this.http
      .get<Line[]>(`${API}/prescription-medicines/`, { params: { status } })
      .pipe(map((list) => list.map((l) => ({ ...l, amount: `₹${l.total}` }))));
  }
  issue(id: number) {
    return this.http.post<Line>(`${API}/prescription-medicines/${id}/issue/`, {});
  }
}
