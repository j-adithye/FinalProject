// Core helpers for the component, DI and reactive state.
import { Component, inject, signal } from '@angular/core';
// Shared page wrapper for the heading and layout.
import { Page } from '../../../../shared/ui/page/page';
// Shared button for the search action.
import { Button } from '../../../../shared/ui/button/button';
// Shared input for the search field.
import { Input } from '../../../../shared/ui/input/input';
// Shared card groups the list.
import { Card } from '../../../../shared/ui/card/card';
// Shared table plus its Column type.
import { Table, Column } from '../../../../shared/ui/table/table';
// The Doctor type for the rows.
import { Doctor } from '../../models/doctor.model';
// Service that owns the HTTP call.
import { DoctorService } from '../../services/doctor.service';

@Component({
  // Tag used in other templates.
  selector: 'app-doctors',
  // Components the template needs.
  imports: [Page, Button, Input, Card, Table],
  // HTML file.
  templateUrl: './doctors.html',
  // SCSS file.
  styleUrl: './doctors.scss',
})
export class Doctors {
  // Inject the doctor service.
  private readonly doctorService = inject(DoctorService);

  // Table columns; every key is a flat Doctor field.
  readonly columns: Column<Doctor>[] = [
    { key: 'id', label: 'ID' },
    { key: 'full_name', label: 'Doctor' },
    { key: 'specialization', label: 'Specialization' },
    { key: 'consultation_fees', label: 'Fee' },
  ];

  // Rows shown in the table.
  readonly doctors = signal<Doctor[]>([]);
  // True while the request runs.
  readonly loading = signal(false);
  // Error text for the table's error state.
  readonly error = signal('');
  // The API's empty-search message.
  readonly notice = signal('');
  // Two-way value for the search field.
  readonly search = signal('');

  // Runs once on creation.
  constructor() {
    // Load the list immediately.
    this.load();
  }

  // Fetches doctors from the service.
  load(): void {
    // Show loading.
    this.loading.set(true);
    // Clear the old error.
    this.error.set('');
    // Subscribe to the observable.
    this.doctorService.list(this.search()).subscribe({
      // Success: store rows and message, stop loading.
      next: (res) => {
        this.doctors.set(res.results);
        this.notice.set(res.message);
        this.loading.set(false);
      },
      // Failure: readable error, stop loading.
      error: (err) => {
        this.error.set(err.error?.detail ?? 'Could not load doctors.');
        this.loading.set(false);
      },
    });
  }
}
