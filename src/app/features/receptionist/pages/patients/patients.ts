// Core helpers: inject() for DI, signal() for reactive state.
import { Component, inject, signal } from '@angular/core';
// Shared layout component that renders the page heading.
import { Page } from '../../../../shared/ui/page/page';
// Shared button component, used for every button.
import { Button } from '../../../../shared/ui/button/button';
// Shared input component, used for every form field.
import { Input } from '../../../../shared/ui/input/input';
// Shared card component, groups content in a white box.
import { Card } from '../../../../shared/ui/card/card';
// Shared modal component, used for the add-patient popup.
import { Modal } from '../../../../shared/ui/modal/modal';
// Shared table component plus its Column type for the list.
import { Table, Column } from '../../../../shared/ui/table/table';
// Type describing one patient as the API returns it.
import { Patient } from '../../models/patient.model';
// Service that owns all HTTP calls, so the component makes none.
import { PatientService } from '../../services/patient.service';

@Component({
  // Tag used in other templates: <app-patients />
  selector: 'app-patients',
  // Every component this template uses must be listed here.
  imports: [Page, Button, Input, Card, Modal, Table],
  // This component's HTML file.
  templateUrl: './patients.html',
  // This component's SCSS file.
  styleUrl: './patients.scss',
})
export class Patients {
  // inject() gets the HTTP service without a constructor parameter.
  private readonly patientService = inject(PatientService);

  // Column definitions for the table: key must match a Patient field.
  readonly columns: Column<Patient>[] = [
    { key: 'id', label: 'Reg. No' },
    { key: 'full_name', label: 'Name' },
    { key: 'phone', label: 'Phone' },
    { key: 'gender', label: 'Gender' },
    { key: 'blood_group', label: 'Blood group' },
  ];

  // The list shown in the table, starts empty.
  readonly patients = signal<Patient[]>([]);
  // True while the request is in flight, drives the table spinner.
  readonly loading = signal(false);
  // Holds an error message, drives the table error state.
  readonly error = signal('');
  // The friendly message the API returns for an empty search.
  readonly notice = signal('');
  // Two-way value for the search box.
  readonly search = signal('');
  // Controls whether the add-patient modal is open.
  readonly showForm = signal(false);
  // Error text shown inside the modal after a failed save.
  readonly formError = signal('');

  // One signal per form field: app-input always works with strings.
  name = signal('');
  dob = signal('');
  gender = signal('');
  bloodGroup = signal('');
  phone = signal('');
  address = signal('');

  // Runs once when the component is created.
  constructor() {
    // Load the patient list immediately.
    this.load();
  }

  // Fetches patients from the service.
  load(): void {
    // Show loading before the request starts.
    this.loading.set(true);
    // Clear any previous error.
    this.error.set('');
    // Subscribe to the observable returned by the service.
    this.patientService.list(this.search()).subscribe({
      // Success: store rows, the API message, stop loading.
      next: (res) => {
        this.patients.set(res.results);
        this.notice.set(res.message);
        this.loading.set(false);
      },
      // Failure: store a readable error, stop loading.
      error: (err) => {
        this.error.set(err.error?.detail ?? 'Could not load patients.');
        this.loading.set(false);
      },
    });
  }

  // Called by the Add patient button.
  openForm(): void {
    // Clear the old form error before showing the modal.
    this.formError.set('');
    this.showForm.set(true);
  }

  // Called by the Save button inside the modal.
  save(): void {
    // Clear the previous form error.
    this.formError.set('');
    // Send only the fields the backend serializer accepts.
    this.patientService.create({
      full_name: this.name().trim(),
      dob: this.dob(),
      gender: this.gender().trim(),
      blood_group: this.bloodGroup().trim(),
      phone: this.phone().trim(),
      address: this.address().trim(),
    }).subscribe({
      // Success: close the modal and reload the list.
      next: () => {
        this.showForm.set(false);
        this.load();
      },
      // Failure: show the backend message inside the modal.
      error: (err) => this.formError.set(this.readError(err)),
    });
  }

  // Called by the Disable button on each row.
  disable(row: Patient): void {
    // Calls POST /patients/{id}/disable/.
    this.patientService.disable(row.id).subscribe({
      // Success: reload so the row disappears from the active list.
      next: () => this.load(),
      // Failure: show it in the table's error area.
      error: (err) => this.error.set(this.readError(err)),
    });
  }

  // Converts any DRF error body into one readable sentence.
  private readError(err: any): string {
    // Sometimes the body is a plain string.
    const body = err.error;
    if (typeof body === 'string') return body;
    // A "detail" key is the common DRF shape.
    if (body?.detail) return body.detail;
    // Field errors arrive as { field: ["message"] }, take the first.
    const first = body && Object.values(body)[0];
    if (Array.isArray(first)) return String(first[0]);
    if (first) return String(first);
    // Fall back to "field: message" for any other shape.
    if (typeof body === 'object' && body !== null) {
      const k = Object.keys(body)[0];
      if (k) return `${k}: ${body[k]}`;
    }
    // Nothing usable in the body at all.
    return 'Something went wrong.';
  }
}
