// Core helpers.
import { Component, computed, inject, signal } from '@angular/core';
// Shared UI components.
import { Page } from '../../../../shared/ui/page/page';
import { Button } from '../../../../shared/ui/button/button';
import { Input } from '../../../../shared/ui/input/input';
import { Card } from '../../../../shared/ui/card/card';
import { Modal } from '../../../../shared/ui/modal/modal';
import { Table, Column } from '../../../../shared/ui/table/table';
import { SearchSelect } from '../../../../shared/ui/search-select/search-select';
// Row types and the two services this page needs.
import { Appointment } from '../../models/appointment.model';
import { AppointmentService } from '../../services/appointment.service';
import { PatientService } from '../../services/patient.service';
import { DoctorService } from '../../services/doctor.service';
import { Patient } from '../../models/patient.model';
import { Doctor } from '../../models/doctor.model';

@Component({
  // Tag used in other templates.
  selector: 'app-appointments',
  // Components the template uses.
  imports: [Page, Button, Input, Card, Modal, Table, SearchSelect],
  // HTML file.
  templateUrl: './appointments.html',
  // SCSS file.
  styleUrl: './appointments.scss',
})
export class Appointments {
  // Three services: appointments plus the two lists for the form.
  private readonly appointmentService = inject(AppointmentService);
  private readonly patientService = inject(PatientService);
  private readonly doctorService = inject(DoctorService);

  patientOptions = computed(() =>
    this.patients().map((p) => ({ value: String(p.id), label: `${p.full_name} (${p.phone})` })),
  );
  doctorOptions = computed(() =>
    this.doctors().map((d) => ({
      value: String(d.id),
      label: `${d.full_name} - ${d.specialization}`,
    })),
  );

  rows = computed(() =>
    this.appointments().map((a) => ({
      ...a,
      patient_name: this.patients().find((p) => p.id === a.patient)?.full_name ?? `#${a.patient}`,
      doctor_name: this.doctors().find((d) => d.id === a.doctor)?.full_name ?? `#${a.doctor}`,
      appointment_date: new Date(a.appointment_date).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      appointment_time: a.appointment_time.slice(0, 5),
    })),
  );

  // Table columns; every key is a flat Appointment field.
  readonly columns: Column<Appointment & { patient_name: string; doctor_name: string }>[] = [
    { key: 'id', label: 'Token' },
    { key: 'patient_name', label: 'Patient' },
    { key: 'doctor_name', label: 'Doctor' },
    { key: 'appointment_date', label: 'Date' },
    { key: 'appointment_time', label: 'Time' },
  ];

  // Rows in the table.
  readonly appointments = signal<Appointment[]>([]);
  // Loading flag for the table.
  readonly loading = signal(false);
  // Error text for the table.
  readonly error = signal('');
  // Success text after booking.
  readonly notice = signal('');
  // Modal visibility.
  readonly showForm = signal(false);
  // Validation message inside the modal.
  readonly formError = signal('');
  // Loaded option lists, used only to help the user pick ids.
  readonly patients = signal<Patient[]>([]);
  readonly doctors = signal<Doctor[]>([]);

  // Form fields, all strings because app-input only gives strings.
  patient = signal('');
  doctor = signal('');
  date = signal('');
  time = signal('');
  reason = signal('');

  // Runs once at creation.
  constructor() {
    // Load the table and the two option lists.
    this.load();
    this.loadOptions();
  }

  // Fetches appointments.
  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.appointmentService.list().subscribe({
      // Success: store rows, stop loading.
      next: (rows) => {
        this.appointments.set(rows);
        this.loading.set(false);
      },
      // Failure: readable error, stop loading.
      error: (err) => {
        this.error.set(err.error?.detail ?? 'Could not load appointments.');
        this.loading.set(false);
      },
    });
  }

  // Fetches patients and doctors so the user can see valid ids.
  private loadOptions(): void {
    // Patients come wrapped in results.
    this.patientService.list().subscribe({
      next: (res) => this.patients.set(res.results),
      error: () => this.patients.set([]),
    });
    // Doctors likewise.
    this.doctorService.list().subscribe({
      next: (res) => this.doctors.set(res.results),
      error: () => this.doctors.set([]),
    });
  }

  // Opens the booking modal.
  openForm(): void {
    this.formError.set('');
    this.notice.set('');
    this.showForm.set(true);
  }

  // Called by Save; sends the numeric ids, not the typed strings.
  save(): void {
    this.formError.set('');
    this.appointmentService
      .create({
        // Convert the string input before sending it to the API.
        patient: Number(this.patient()),
        doctor: Number(this.doctor()),
        appointment_date: this.date(),
        // Add seconds if the browser gave "HH:MM".
        appointment_time: this.time().length === 5 ? `${this.time()}:00` : this.time(),
        reason: this.reason().trim(),
      })
      .subscribe({
        // Success: show the token, close the modal, reload.
        next: (res) => {
          this.notice.set(`${res.message} Token: ${res.patient_token}`);
          this.showForm.set(false);
          this.load();
        },
        // Failure: put the backend message in the modal.
        error: (err) => this.formError.set(this.readError(err)),
      });
  }

  // Generates the bill for one appointment.
  generateBill(row: Appointment): void {
    this.error.set('');
    this.notice.set('');
    this.appointmentService.generateBill(row.id).subscribe({
      // Success: show the total.
      next: (res) => {
        this.notice.set(`${res.message} Total: ${res.grand_total}`);
        this.load();
      },
      // Failure: show why (consultation or medicines not finished).
      error: (err) => this.notice.set(this.readError(err)),
    });
  }

  // Turns any DRF error body into one readable sentence.
  private readError(err: any): string {
    const body = err.error;
    // Plain string body.
    if (typeof body === 'string') return body;
    // Common DRF "detail" key.
    if (body?.detail) return body.detail;
    // Field errors arrive as { field: ["message"] }.
    const first = body && Object.values(body)[0];
    if (Array.isArray(first)) return String(first[0]);
    if (first) return String(first);
    // Any other object shape.
    if (typeof body === 'object' && body !== null) {
      const k = Object.keys(body)[0];
      if (k) return `${k}: ${body[k]}`;
    }
    return 'Something went wrong.';
  }
}
