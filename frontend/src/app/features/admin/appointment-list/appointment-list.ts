import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { API_URL } from '../../../env/apiurl';
import { Page } from '../../../shared/ui/page/page';
import { Column, Table } from '../../../shared/ui/table/table';
import { StaffService } from '../staff-service';

interface Appointment {
  id: number;
  doctor: number;
  patient: number;
  appointment_date: string;
  appointment_time: string;
  reason: string;
}

interface Row {
  time: string;
  doctor: string;
  patient: number;
  reason: string;
}

@Component({
  selector: 'app-appointment-list',
  imports: [Page, Table],
  templateUrl: './appointment-list.html',
})
export class AppointmentList {
  private http = inject(HttpClient);
  private staffService = inject(StaffService);

  columns: Column<Row>[] = [
    { key: 'time', label: 'Time' },
    { key: 'doctor', label: 'Doctor' },
    { key: 'patient', label: 'Patient ID' },
    { key: 'reason', label: 'Reason' },
  ];
  rows = signal<Row[]>([]);
  loading = signal(true);
  error = signal('');

  constructor() {
    forkJoin({
      list: this.http.get<Appointment[]>(`${API_URL}/admin/appointments/`),
      staff: this.staffService.list(),
    }).subscribe({
      next: ({ list, staff }) => {
        this.rows.set(
          [...list]
            .sort((a, b) => a.appointment_time.localeCompare(b.appointment_time))
            .map((a) => ({
              time: a.appointment_time.slice(0, 5),
              doctor: staff.find((s) => s.id === a.doctor)?.full_name ?? `Staff ${a.doctor}`,
              patient: a.patient,
              reason: a.reason,
            })),
        );
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load appointments.');
        this.loading.set(false);
      },
    });
  }
}
