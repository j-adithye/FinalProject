// One doctor as the read-only DoctorSerializer returns it.
export interface Doctor {
  // DoctorDetails primary key.
  id: number;
  // The doctor's name, flattened from the related user.
  full_name: string;
  // Medical specialization, e.g. "Cardiology".
  specialization: string;
  // Consultation fee, DRF sends decimals as strings.
  consultation_fees: string;
  // Working days, a list of names like "Monday".
  weekdays: string[];
  // Daily start time, "HH:MM:SS".
  start_time: string;
  // Daily end time, "HH:MM:SS".
  end_time: string;
}

// Shape of GET /api/receptionist/doctors/.
export interface DoctorListResponse {
  // Friendly empty-search text, may be "".
  message: string;
  // The doctor rows.
  results: Doctor[];
}
