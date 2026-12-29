import { Component, computed, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { Button } from '../../../shared/ui/button/button';
import { Input } from '../../../shared/ui/input/input';
import { Modal } from '../../../shared/ui/modal/modal';
import { Page } from '../../../shared/ui/page/page';
import { Select } from '../../../shared/ui/select/select';
import { Column, Table } from '../../../shared/ui/table/table';
import { Doctor, DoctorService } from '../doctor-service';
import { Staff, StaffService } from '../staff-service';

// ids must match the Weekday table
const DAYS = [
  { id: 1, name: 'Mon' },
  { id: 2, name: 'Tue' },
  { id: 3, name: 'Wed' },
  { id: 4, name: 'Thu' },
  { id: 5, name: 'Fri' },
  { id: 6, name: 'Sat' },
  { id: 7, name: 'Sun' },
];

const EMPTY = {
  doctor: '',
  specialization: '',
  consultation_fees: '',
  start_time: '',
  end_time: '',
  weekdays: [] as number[],
};

type Form = typeof EMPTY;
type TextKey = Exclude<keyof Form, 'weekdays'>;
type Errors = Partial<Record<keyof Form | 'detail' | 'non_field_errors', string>>;
type Row = Doctor & { name: string; days: string; hours: string };

@Component({
  selector: 'app-doctor-list',
  imports: [Button, Input, Modal, Page, Select, Table],
  templateUrl: './doctor-list.html',
})
export class DoctorList {
  private service = inject(DoctorService);
  private staffService = inject(StaffService);

  days = DAYS;
  columns: Column<Row>[] = [
    { key: 'name', label: 'Name' },
    { key: 'specialization', label: 'Specialization' },
    { key: 'days', label: 'Days' },
    { key: 'hours', label: 'Hours' },
    { key: 'consultation_fees', label: 'Fee' },
  ];

  doctors = signal<Doctor[]>([]);
  staff = signal<Staff[]>([]);
  loading = signal(false);
  loadError = signal('');
  showForm = signal(false);
  editing = signal(false);
  form = signal<Form>({ ...EMPTY });
  errors = signal<Errors>({});
  saving = signal(false);

  rows = computed<Row[]>(() =>
    this.doctors().map((d) => ({
      ...d,
      name: this.nameOf(d.doctor),
      days: DAYS.filter((x) => d.weekdays.includes(x.id))
        .map((x) => x.name)
        .join(', '),
      hours: `${d.start_time.slice(0, 5)} - ${d.end_time.slice(0, 5)}`,
    })),
  );

  // active doctor-role staff who don't have details yet
  available = computed(() =>
    this.staff()
      .filter((s) => s.roleid === 2 && s.is_active)
      .filter((s) => !this.doctors().some((d) => d.doctor === s.id))
      .map((s) => ({ value: String(s.id), label: s.full_name })),
  );

  constructor() {
    this.load();
  }

  nameOf(id: number) {
    return this.staff().find((s) => s.id === id)?.full_name ?? `Staff ${id}`;
  }

  load() {
    this.loading.set(true);
    this.loadError.set('');
    forkJoin({ doctors: this.service.list(), staff: this.staffService.list() }).subscribe({
      next: ({ doctors, staff }) => {
        this.doctors.set(doctors);
        this.staff.set(staff);
        this.loading.set(false);
      },
      error: () => {
        this.loadError.set('Could not load doctors.');
        this.loading.set(false);
      },
    });
  }

  set(key: TextKey, value: string) {
    this.form.update((f) => ({ ...f, [key]: value }));
  }

  toggleDay(id: number) {
    this.form.update((f) => ({
      ...f,
      weekdays: f.weekdays.includes(id) ? f.weekdays.filter((d) => d !== id) : [...f.weekdays, id],
    }));
  }

  add() {
    this.open(false, { ...EMPTY });
  }

  edit(d: Doctor) {
    this.open(true, {
      doctor: String(d.doctor),
      specialization: d.specialization,
      consultation_fees: d.consultation_fees,
      start_time: d.start_time.slice(0, 5),
      end_time: d.end_time.slice(0, 5),
      weekdays: [...d.weekdays],
    });
  }

  private open(editing: boolean, form: Form) {
    this.editing.set(editing);
    this.form.set(form);
    this.errors.set({});
    this.showForm.set(true);
  }

  save(event: Event) {
    event.preventDefault();
    const f = this.form();
    if (!f.doctor || f.weekdays.length === 0) {
      this.errors.set({ detail: 'Pick a doctor and at least one day.' });
      return;
    }

    const data: Doctor = { ...f, doctor: Number(f.doctor) };
    const request = this.editing() ? this.service.update(data) : this.service.create(data);

    this.saving.set(true);
    this.errors.set({});
    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.showForm.set(false);
        this.load();
      },
      error: (err) => {
        this.saving.set(false);
        this.errors.set(
          err.status === 400
            ? Object.fromEntries(
                Object.entries(err.error).map(([k, v]) => [
                  k,
                  Array.isArray(v) ? v.join(' ') : String(v),
                ]),
              )
            : { detail: 'Could not save. Try again.' },
        );
      },
    });
  }
}
