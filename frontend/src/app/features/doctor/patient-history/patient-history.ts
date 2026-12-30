import { HttpClient } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink, RouterLinkActive } from '@angular/router';
import { API_URL } from '../../../env/apiurl';
import { Button } from '../../../shared/ui/button/button';
import { Card } from '../../../shared/ui/card/card';
import { Input } from '../../../shared/ui/input/input';
import { Page } from '../../../shared/ui/page/page';
import { Column, Table } from '../../../shared/ui/table/table';
import { toSignal } from '@angular/core/rxjs-interop';
import { DoctorApi } from '../doctor-api';

interface Note {
  appointment_date: string;
  doctor_name: string;
  symptoms: string;
  diagnosis: string;
  notes: string;
}

interface Test {
  created_at: string;
  test_name: string;
  result_value: string;
  unit: string;
  reference_range: string;
  remarks: string;
}

interface Medicine {
  prescription_date: string;
  medicine_name: string;
  strength: string;
  quantity: number;
  diagnosis: string;
}

const day = (d: Date) => d.toLocaleDateString('en-CA'); // YYYY-MM-DD

@Component({
  selector: 'app-patient-history',
  imports: [RouterLink, Button, Input, Page, Table, RouterLinkActive],
  templateUrl: './patient-history.html',
  styleUrl: './patient-history.scss',
})
export class PatientHistory {
  private http = inject(HttpClient);
  private route = inject(ActivatedRoute);
  patientId = this.route.snapshot.paramMap.get('id')!;
  private api = inject(DoctorApi);
  patientName = signal('');
  private params = toSignal(this.route.paramMap);
  tab = computed(() => this.params()?.get('tab'));
  private url = `${API_URL}/doctor/patient/${this.patientId}`;

  from = signal(day(new Date(new Date().setFullYear(new Date().getFullYear() - 1))));
  to = signal(day(new Date()));

  notes = signal<Note[]>([]);
  tests = signal<Test[]>([]);
  medicines = signal<Medicine[]>([]);
  notesError = signal('');
  testsError = signal('');
  medicinesError = signal('');

  noteColumns: Column<Note>[] = [
    { key: 'appointment_date', label: 'Date' },
    { key: 'doctor_name', label: 'Doctor' },
    { key: 'symptoms', label: 'Symptoms' },
    { key: 'diagnosis', label: 'Diagnosis' },
    { key: 'notes', label: 'Notes' },
  ];
  testColumns: Column<Test>[] = [
    { key: 'created_at', label: 'Date' },
    { key: 'test_name', label: 'Test' },
    { key: 'result_value', label: 'Result' },
    { key: 'unit', label: 'Unit' },
    { key: 'reference_range', label: 'Range' },
    { key: 'remarks', label: 'Remarks' },
  ];
  medicineColumns: Column<Medicine>[] = [
    { key: 'prescription_date', label: 'Date' },
    { key: 'medicine_name', label: 'Medicine' },
    { key: 'strength', label: 'Strength' },
    { key: 'quantity', label: 'Qty' },
    { key: 'diagnosis', label: 'Diagnosis' },
  ];

  constructor() {
    this.http.get<Note[]>(`${this.url}/log/`).subscribe({
      next: (list) => this.notes.set(list),
      error: () => this.notesError.set('Could not load notes.'),
    });
    this.http.get<Test[]>(`${this.url}/tests/`).subscribe({
      next: (list) =>
        this.tests.set(list.map((t) => ({ ...t, created_at: t.created_at.slice(0, 10) }))),
      error: () => this.testsError.set('Could not load tests.'),
    });
    this.api.today().subscribe({
      next: (list) =>
        this.patientName.set(
          list.find((a) => a.patient === Number(this.patientId))?.patient_name ?? '',
        ),
    });
    this.loadMedicines();
  }

  loadMedicines() {
    this.medicinesError.set('');
    const params = { start_date: this.from(), end_date: this.to() };
    this.http.get<Medicine[]>(`${this.url}/medicines/`, { params }).subscribe({
      next: (list) =>
        this.medicines.set(
          list.map((m) => ({ ...m, prescription_date: m.prescription_date.slice(0, 10) })),
        ),
      error: (err) => this.medicinesError.set(err.error?.error ?? 'Could not load medicines.'),
    });
  }
}
