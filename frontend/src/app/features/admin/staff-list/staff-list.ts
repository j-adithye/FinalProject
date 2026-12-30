import { Component, computed, inject, signal } from '@angular/core';
import { Auth } from '../../../core/auth';
import { Button } from '../../../shared/ui/button/button';
import { Input } from '../../../shared/ui/input/input';
import { Modal } from '../../../shared/ui/modal/modal';
import { Page } from '../../../shared/ui/page/page';
import { Select } from '../../../shared/ui/select/select';
import { Column, Table } from '../../../shared/ui/table/table';
import { Staff, StaffPayload, StaffService } from '../staff-service';

const ROLES = [
  { value: '1', label: 'Admin' },
  { value: '2', label: 'Doctor' },
  { value: '3', label: 'Receptionist' },
  { value: '4', label: 'Lab' },
  { value: '5', label: 'Pharmacist' },
];

const EMPTY = {
  username: '',
  password: '',
  full_name: '',
  email: '',
  phone: '',
  gender: '',
  dob: '',
  doj: '',
  salary: '',
  address: '',
  roleid: '',
};

type Form = typeof EMPTY;
type Errors = Partial<Record<keyof Form | 'detail' | 'non_field_errors', string>>;
type Row = Staff & { role: string; status: string };

@Component({
  selector: 'app-staff-list',
  imports: [Button, Input, Modal, Page, Select, Table],
  templateUrl: './staff-list.html',
})
export class StaffList {
  private service = inject(StaffService);
  auth = inject(Auth);

  roles = ROLES;
  genders = ['Male', 'Female', 'Other'].map((g) => ({ value: g, label: g }));
  columns: Column<Row>[] = [
    { key: 'full_name', label: 'Name' },
    { key: 'username', label: 'Username' },
    { key: 'role', label: 'Role' },
    { key: 'phone', label: 'Phone' },
    { key: 'status', label: 'Status' },
  ];

  staff = signal<Staff[]>([]);
  rows = computed<Row[]>(() =>
    this.staff().map((s) => ({
      ...s,
      role: ROLES.find((r) => r.value === String(s.roleid))?.label ?? '-',
      status: s.is_active ? 'Active' : 'Inactive',
    })),
  );
  loading = signal(false);
  loadError = signal('');

  showForm = signal(false);
  editingId = signal<number | null>(null);
  form = signal<Form>({ ...EMPTY });
  errors = signal<Errors>({});
  saving = signal(false);

  constructor() {
    this.load();
  }

  load() {
    this.loading.set(true);
    this.loadError.set('');
    this.service.list().subscribe({
      next: (data) => {
        this.staff.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.loadError.set('Could not load staff.');
        this.loading.set(false);
      },
    });
  }

  set(key: keyof Form, value: string) {
    this.form.update((f) => ({ ...f, [key]: value }));
  }

  add() {
    this.open(null, { ...EMPTY });
  }

  edit(s: Staff) {
    this.open(s.id, {
      username: s.username,
      password: '',
      full_name: s.full_name,
      email: s.email,
      phone: s.phone,
      gender: s.gender,
      dob: s.dob,
      doj: s.doj,
      salary: s.salary,
      address: s.address,
      roleid: String(s.roleid),
    });
  }

  private open(id: number | null, form: Form) {
    this.editingId.set(id);
    this.form.set(form);
    this.errors.set({});
    this.showForm.set(true);
  }

  save(event: Event) {
    event.preventDefault();
    const { password, roleid, ...rest } = this.form();
    const data: StaffPayload = { ...rest };
    if (roleid) data.roleid = Number(roleid);
    if (password) data.password = password;

    const id = this.editingId();
    const request = id === null ? this.service.create(data) : this.service.update(id, data);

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
        if (err.status !== 400) {
          this.errors.set({ detail: 'Could not save. Try again.' });
          return;
        }
        this.errors.set(
          Object.fromEntries(
            Object.entries(err.error).map(([k, v]) => [
              k,
              Array.isArray(v) ? v.join(' ') : String(v),
            ]),
          ),
        );
      },
    });
  }

  toggle(s: Staff) {
    this.service.update(s.id, { is_active: !s.is_active }).subscribe({
      next: () => this.load(),
      error: () => this.loadError.set('Could not update status.'),
    });
  }
}
