import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { Observable, Subscription } from 'rxjs';
import { Button } from '../../shared/ui/button/button';
import { Card } from '../../shared/ui/card/card';
import { Input } from '../../shared/ui/input/input';
import { Modal } from '../../shared/ui/modal/modal';
import { Page } from '../../shared/ui/page/page';
import { Column, Table } from '../../shared/ui/table/table';
import { Line, Medicine, NewMedicine, PharmacistService } from './pharmacist.service';
import { ActivatedRoute } from '@angular/router';

const emptyForm = (): NewMedicine => ({
  name: '',
  generic_name: '',
  company_name: '',
  unit_price: '',
});

@Component({
  selector: 'app-pharmacist',
  imports: [Page, Button, Card, Input, Modal, Table],
  templateUrl: './pharmacist.html',
  styleUrl: './pharmacist.scss',
})
export class Pharmacist {
  private api = inject(PharmacistService);

  tab = signal<'issue' | 'medicines'>(inject(ActivatedRoute).snapshot.data['tab'] ?? 'issue');
  status = signal('PENDING');
  lines = signal<Line[]>([]);
  medicines = signal<Medicine[]>([]);
  loading = signal(false);
  error = signal('');
  message = signal('');
  formError = signal('');
  busy = signal(false);
  modal = signal<'add' | 'stock' | 'disable' | null>(null);
  selected = signal<Medicine | null>(null);
  inactive = signal(false);
  search = signal('');
  quantity = signal('');
  form = signal(emptyForm());
  private request?: Subscription;

  lineColumns: Column<Line>[] = [
    { key: 'patient_name', label: 'Patient' },
    { key: 'doctor_name', label: 'Doctor' },
    { key: 'medicine_name', label: 'Medicine' },
    { key: 'quantity_required', label: 'Qty' },
    { key: 'current_stock', label: 'Stock' },
    { key: 'amount' as keyof Line, label: 'Total' },
  ] as Column<Line>[];
  medicineColumns = [
    { key: 'id', label: 'Code' },
    { key: 'name', label: 'Name' },
    { key: 'generic_name', label: 'Generic' },
    { key: 'company_name', label: 'Company' },
    { key: 'price', label: 'Price' },
    { key: 'stock_left', label: 'Stock' },
    { key: 'state', label: 'Status' },
  ] as Column<Medicine>[];

  constructor() {
    this.load();
  }

  show(tab: 'issue' | 'medicines') {
    this.tab.set(tab);
    this.message.set('');
    this.load();
  }

  load() {
    this.request?.unsubscribe();
    this.loading.set(true);
    this.error.set('');
    const done = {
      error: (e: HttpErrorResponse) => {
        this.loading.set(false);
        this.error.set(this.text(e));
      },
    };
    if (this.tab() === 'issue') {
      this.lines.set([]);
      this.request = this.api.lines(this.status()).subscribe({
        ...done,
        next: (rows) => {
          this.lines.set(rows);
          this.loading.set(false);
        },
      });
    } else {
      this.medicines.set([]);
      this.request = this.api.medicines(this.search().trim(), this.inactive()).subscribe({
        ...done,
        next: (rows) => {
          this.medicines.set(rows);
          this.loading.set(false);
        },
      });
    }
  }

  toggleInactive() {
    this.inactive.update((v) => !v);
    this.load();
  }

  open(modal: 'add' | 'stock' | 'disable', medicine: Medicine | null = null) {
    this.selected.set(medicine);
    this.form.set(emptyForm());
    this.quantity.set('');
    this.formError.set('');
    this.message.set('');
    this.modal.set(modal);
  }

  setField(key: keyof NewMedicine, value: string) {
    this.form.update((f) => ({ ...f, [key]: value }));
  }

  setStatus(status: string) {
    this.status.set(status);
    this.message.set('');
    this.load();
  }

  issue(line: Line) {
    this.run(
      this.api.issue(line.id),
      () => `Issued ${line.medicine_name} to ${line.patient_name}.`,
    );
  }

  add() {
    const form = this.form();
    if (Object.values(form).some((v) => !String(v).trim()))
      return this.formError.set('Fill in every field.');
    this.run(this.api.add(form), (m) => `Added ${m.name}.`);
  }

  addStock() {
    const quantity = Number(this.quantity());
    if (!Number.isInteger(quantity) || quantity < 1)
      return this.formError.set('Enter a whole number above 0.');
    this.run(
      this.api.addStock(this.selected()!.id, quantity),
      (m) => `${m.name} now has ${m.stock_left} in stock.`,
    );
  }

  disable() {
    const medicine = this.selected()!;
    this.run(this.api.disable(medicine.id), () => `Disabled ${medicine.name}.`);
  }

  enable(medicine: Medicine) {
    this.run(this.api.enable(medicine.id), () => `Enabled ${medicine.name}.`);
  }

  private run<T>(request: Observable<T>, success: (value: T) => string) {
    if (this.busy()) return;
    this.busy.set(true);
    this.message.set('');
    this.formError.set('');
    request.subscribe({
      next: (value) => {
        this.busy.set(false);
        this.modal.set(null);
        this.message.set(success(value));
        this.load();
      },
      error: (e) => {
        this.busy.set(false);
        (this.modal() ? this.formError : this.message).set(this.text(e));
      },
    });
  }

  private text(e: HttpErrorResponse): string {
    if (e.status === 0) return 'Cannot reach the server.';
    if (e.status >= 500) return 'Server error. Try again.';
    const body = e.error?.detail ?? e.error;
    return typeof body === 'string'
      ? body
      : Object.values(body ?? {})
          .flat()
          .join(' ');
  }
}
