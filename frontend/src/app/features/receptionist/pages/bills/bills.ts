import { Component, inject, signal } from '@angular/core';
import { Button } from '../../../../shared/ui/button/button';
import { Card } from '../../../../shared/ui/card/card';
import { Input } from '../../../../shared/ui/input/input';
import { Modal } from '../../../../shared/ui/modal/modal';
import { Page } from '../../../../shared/ui/page/page';
import { Select } from '../../../../shared/ui/select/select';
import { Column, Table } from '../../../../shared/ui/table/table';
import { Billing } from '../../models/billing.model';
import { BillingService } from '../../services/billing.service';

type Row = Billing & { paid_date: string };

@Component({
  selector: 'app-bills',
  imports: [Button, Card, Input, Modal, Page, Select, Table],
  templateUrl: './bills.html',
  styleUrl: './bills.scss',
})
export class Bills {
  private readonly billingService = inject(BillingService);

  readonly columns: Column<Row>[] = [
    { key: 'prescription', label: 'Bill' },
    { key: 'appointment_id', label: 'Appointment' },
    { key: 'patient_name', label: 'Patient' },
    { key: 'consultation_fees', label: 'Fee' },
    { key: 'grand_total', label: 'Grand total' },
    { key: 'payment_mode', label: 'Mode' },
    { key: 'paid_date', label: 'Paid on' },
  ];
  readonly modes = [
    { value: 'CASH', label: 'Cash' },
    { value: 'CARD', label: 'Card' },
    { value: 'UPI', label: 'UPI' },
  ];

  readonly bills = signal<Row[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly selected = signal<Row | null>(null);
  readonly formError = signal('');
  readonly saving = signal(false);
  mode = signal('');
  reference = signal('');

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.billingService.list().subscribe({
      next: (rows) => {
        this.bills.set(
          rows.map((b) => ({
            ...b,
            paid_date: b.paid_on ? new Date(b.paid_on).toLocaleString('en-IN') : '-',
          })),
        );
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.detail ?? 'Could not load bills.');
        this.loading.set(false);
      },
    });
  }

  open(bill: Row): void {
    this.selected.set(bill);
    this.mode.set('');
    this.reference.set('');
    this.formError.set('');
  }

  pay(): void {
    this.saving.set(true);
    this.formError.set('');
    this.billingService
      .pay(this.selected()!.prescription, {
        mode: this.mode(),
        reference_no: this.reference().trim(),
      })
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.selected.set(null);
          this.load();
        },
        error: (err) => {
          this.saving.set(false);
          this.formError.set(err.error?.detail ?? 'Payment failed.');
        },
      });
  }
}
