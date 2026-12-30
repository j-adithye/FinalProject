// One bill as BillingSerializer returns it.
export interface Billing {
  // The related prescription's id, used as the bill identifier here.
  prescription: number;
  // The appointment this bill belongs to.
  appointment_id: number;
  // Patient's name, flattened by the backend.
  patient_name: string;
  // Doctor's fee, DRF sends decimals as strings.
  consultation_fees: string;
  // Medicines plus tests total.
  sub_total: string;
  // Computed tax amount.
  taxes: string;
  // sub_total + fees + taxes.
  grand_total: string;
  // When the bill was generated.
  created_on: string;
  // Null until the bill is paid, read-only here.
  paid_on: string | null;

  payment_mode: string | null;
}

// Shape of GET /api/receptionist/bills/ (plain list, no wrapper).
export type BillingListResponse = Billing[];
