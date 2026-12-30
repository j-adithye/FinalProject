// One appointment as AppointmentSerializer returns it.
export interface Appointment {
  // Appointment primary key, also used as the patient token.
  id: number;
  // Patient's registration number (write) / id (read).
  patient: number;
  // DoctorDetails id.
  doctor: number;
  // Date string, "YYYY-MM-DD".
  appointment_date: string;
  // Time string, "HH:MM" or "HH:MM:SS".
  appointment_time: string;
  // Free-text reason for the visit.
  reason: string;
  // When the appointment was booked, read-only.
  created_on: string;

  has_bill: boolean;
}

// Shape of GET /api/receptionist/appointments/ (plain list, no wrapper).
export type AppointmentListResponse = Appointment[];

// Shape of POST /api/receptionist/appointments/.
export interface AppointmentCreateResponse {
  // "Appointment booked successfully."
  message: string;
  // New appointment id.
  appointment_id: number;
  // The same id, shown to the patient as their token.
  patient_token: number;
  // The created appointment.
  appointment: Appointment;
}
