// One patient exactly as the API returns it.
// Field names match the backend PatientSerializer fields.
export interface Patient {
  // Registration number, the backend "id".
  id: number;
  // Patient's full name.
  full_name: string;
  // Date of birth, sent and received as a date string.
  dob: string;
  // One of "F", "M" or "O".
  gender: string;
  // One of the supported blood groups, e.g. "A+".
  blood_group: string;
  // Exactly 10 digits.
  phone: string;
  // Free-text address, max 100 characters.
  address: string;
  // When the record was created, read-only.
  created_on: string;
  // False once the patient is disabled.
  is_active: boolean;
}

// Shape of GET /api/receptionist/patients/.
export interface PatientListResponse {
  // Friendly empty-search text the backend sends, may be "".
  message: string;
  // The patient rows themselves.
  results: Patient[];
}

// Shape of POST /api/receptionist/patients/.
export interface PatientCreateResponse {
  // Always "Successfully added".
  message: string;
  // The new patient's registration number.
  registration_number: number;
  // The created patient record.
  patient: Patient;
}
