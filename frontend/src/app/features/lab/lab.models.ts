export interface LabRequest {
  id: number;
  prescription: number;
  test: number;
  patient_name: string;
  test_name: string;
  quantity_alloted: number;
  unit_price: string;
  total: string;
  status: string;
}

export interface LabResult {
  id: number;
  patient_name: string;
  prescription_test: number;
  test_name: string;
  technician: number;
  technician_name: string;
  result_value: string;
  unit: string;
  reference_range: string;
  remarks: string;
}

export interface LabResultCreate {
  prescription_test: number;
  result_value: string;
  unit: string;
  reference_range: string;
  remarks: string;
}
