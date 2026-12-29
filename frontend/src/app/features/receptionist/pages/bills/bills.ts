// Core helpers.
import { Component, inject, signal } from '@angular/core';
// Shared UI pieces.
import { Page } from '../../../../shared/ui/page/page';
import { Card } from '../../../../shared/ui/card/card';
import { Table, Column } from '../../../../shared/ui/table/table';
// Row type and the service.
import { Billing } from '../../models/billing.model';
import { BillingService } from '../../services/billing.service';

@Component({
  // Tag for other templates.
  selector: 'app-bills',
  // Components the template needs.
  imports: [Page, Card, Table],
  // HTML file.
  templateUrl: './bills.html',
  // SCSS file.
  styleUrl: './bills.scss',
})
export class Bills {
  // Inject the billing service.
  private readonly billingService = inject(BillingService);

  // Table columns; every key is a flat Billing field.
  readonly columns: Column<Billing>[] = [
    { key: 'prescription', label: 'Bill' },
    { key: 'appointment_id', label: 'Appointment' },
    { key: 'patient_name', label: 'Patient' },
    { key: 'consultation_fees', label: 'Fee' },
    { key: 'grand_total', label: 'Grand total' },
  ];

  // Rows in the table.
  readonly bills = signal<Billing[]>([]);
  // Loading flag for the table.
  readonly loading = signal(false);
  // Error text for the table.
  readonly error = signal('');

  // Runs once at creation.
  constructor() {
    // Load the list.
    this.load();
  }

  // Fetches bills.
  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.billingService.list().subscribe({
      // Success: store rows, stop loading.
      next: (rows) => {
        this.bills.set(rows);
        this.loading.set(false);
      },
      // Failure: readable error, stop loading.
      error: (err) => {
        this.error.set(err.error?.detail ?? 'Could not load bills.');
        this.loading.set(false);
      },
    });
  }
}
