import { Component, computed, inject, signal } from '@angular/core';
import { Button } from '../../../shared/ui/button/button';
import { Input } from '../../../shared/ui/input/input';
import { Modal } from '../../../shared/ui/modal/modal';
import { Page } from '../../../shared/ui/page/page';
import { Select } from '../../../shared/ui/select/select';
import { Column, Table } from '../../../shared/ui/table/table';
import { Appointment, Catalog, DoctorApi, Prescription } from '../doctor-api';
import { Router } from '@angular/router';

@Component({
  selector: 'app-doctor-home',
  imports: [Button, Input, Modal, Page, Select, Table],
  templateUrl: './doctor-home.html',
})
export class DoctorHome {
  private api = inject(DoctorApi);

  private router = inject(Router);

  history(a: Appointment, tab: 'log' | 'tests' | 'medicines') {
    this.router.navigate(['/doctor/patient', a.patient, tab]);
  }
  columns: Column<Appointment>[] = [
    { key: 'id', label: 'Appointment ID' },
    { key: 'appointment_time', label: 'Time' },
    { key: 'patient_name', label: 'Patient' },
    { key: 'reason', label: 'Reason' },
  ];
  rows = signal<Appointment[]>([]);
  loading = signal(true);
  loadError = signal('');

  catalog = signal<Catalog>({ medicines: [], tests: [] });
  medicineOptions = computed(() =>
    this.catalog().medicines.map((m) => ({
      value: String(m.id),
      label: `${m.name} ${m.strength}`,
    })),
  );

  selected = signal<Appointment | null>(null);
  existing = signal<Prescription | null>(null);
  checking = signal(false);
  saving = signal(false);
  error = signal('');

  symptoms = signal('');
  diagnosis = signal('');
  notes = signal('');
  medicines = signal<{ id: string; qty: string }[]>([]);
  tests = signal<number[]>([]);

  constructor() {
    this.api.today().subscribe({
      next: (list) => {
        this.rows.set(list);
        this.loading.set(false);
      },
      error: () => {
        this.loadError.set('Could not load appointments.');
        this.loading.set(false);
      },
    });
    this.api.catalog().subscribe({
      next: (c) => this.catalog.set(c),
      error: () => this.loadError.set('Could not load medicines and tests.'),
    });
  }

  open(a: Appointment) {
    this.selected.set(a);
    this.existing.set(null);
    this.error.set('');
    this.symptoms.set('');
    this.diagnosis.set('');
    this.notes.set('');
    this.medicines.set([]);
    this.tests.set([]);
    this.checking.set(true);
    this.api.prescription(a.id).subscribe({
      next: (p) => {
        this.existing.set(p);
        this.checking.set(false);
      },
      error: (err) => {
        this.checking.set(false);
        if (err.status !== 404) this.error.set('Could not check the prescription.');
      },
    });
  }

  addMedicine() {
    this.medicines.update((list) => [...list, { id: '', qty: '1' }]);
  }

  setMedicine(index: number, key: 'id' | 'qty', value: string) {
    this.medicines.update((list) => list.map((m, i) => (i === index ? { ...m, [key]: value } : m)));
  }

  toggleTest(id: number) {
    this.tests.update((t) => (t.includes(id) ? t.filter((x) => x !== id) : [...t, id]));
  }

  save(event: Event) {
    event.preventDefault();
    this.saving.set(true);
    this.error.set('');
    const data = {
      symptoms: this.symptoms(),
      diagnosis: this.diagnosis(),
      notes: this.notes(),
      medicines: this.medicines()
        .filter((m) => m.id)
        .map((m) => ({
          medicine_id: Number(m.id),
          quantity_alloted: Number(m.qty),
          status: 'PENDING',
        })),
      tests: this.tests().map((id) => ({ test_id: id, quantity_alloted: 1, status: 'PENDING' })),
    };
    this.api.prescribe(this.selected()!.id, data).subscribe({
      next: (p) => {
        this.existing.set(p);
        this.saving.set(false);
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(`Could not save: ${JSON.stringify(err.error)}`);
      },
    });
  }
}
