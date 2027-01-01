import { Component, inject, signal } from '@angular/core';
import { Button } from '../../../shared/ui/button/button';
import { Card } from '../../../shared/ui/card/card';
import { Input } from '../../../shared/ui/input/input';
import { Page } from '../../../shared/ui/page/page';
import { Column, Table } from '../../../shared/ui/table/table';
import { LabRequest, LabResult } from '../lab.models';
import { LabService } from '../lab.service';
import { Modal } from '../../../shared/ui/modal/modal';

@Component({
  selector: 'app-lab-home',
  imports: [Button, Card, Input, Page, Table, Modal],
  templateUrl: './lab-home.html',
  styleUrl: './lab-home.scss',
})
export class LabHome {
  private labService = inject(LabService);

  requests = signal<LabRequest[]>([]);
  results = signal<LabResult[]>([]);
  loadingRequests = signal(false);
  loadingResults = signal(false);
  submittingResult = signal(false);
  requestError = signal('');
  resultError = signal('');
  formError = signal('');
  successMessage = signal('');

  date = signal('');
  selectedRequestId = signal<number | null>(null);
  editingId = signal<number | null>(null);
  resultValue = signal('');
  unit = signal('');
  referenceRange = signal('');
  remarks = signal('');

  requestColumns: Column<LabRequest>[] = [
    { key: 'patient_name', label: 'Patient' },
    { key: 'test_name', label: 'Test' },
    { key: 'quantity_alloted', label: 'Quantity' },
    { key: 'status', label: 'Status' },
  ];

  resultColumns: Column<LabResult>[] = [
    { key: 'patient_name', label: 'Patient' },
    { key: 'test_name', label: 'Test' },
    { key: 'result_value', label: 'Result' },
    { key: 'unit', label: 'Unit' },
    { key: 'reference_range', label: 'Reference Range' },
    { key: 'technician_name', label: 'Technician' },
  ];

  constructor() {
    this.loadRequests();
    this.loadResults();
  }

  count(status: string) {
    return this.requests().filter((r) => r.status === status).length;
  }

  setDate(value: string) {
    this.date.set(value);
    this.loadRequests();
  }

  loadRequests() {
    this.loadingRequests.set(true);
    this.requestError.set('');
    this.labService.getRequests(this.date()).subscribe({
      next: (data) => {
        this.requests.set(data);
        this.loadingRequests.set(false);
      },
      error: () => {
        this.requestError.set('Unable to load lab requests.');
        this.loadingRequests.set(false);
      },
    });
  }

  loadResults() {
    this.loadingResults.set(true);
    this.resultError.set('');
    this.labService.getResults().subscribe({
      next: (data) => {
        this.results.set(data);
        this.loadingResults.set(false);
      },
      error: () => {
        this.resultError.set('Unable to load lab results.');
        this.loadingResults.set(false);
      },
    });
  }

  issueRequest(id: number) {
    if (!confirm('Are you sure you want to issue this test?')) return;

    this.labService.issueRequest(id).subscribe({
      next: () => {
        this.successMessage.set('Test issued successfully.');
        this.loadRequests();
      },
      error: () => this.requestError.set('Unable to issue test. Please try again.'),
    });
  }

  openResultForm(request: LabRequest) {
    this.editingId.set(null);
    this.selectedRequestId.set(request.id);
    this.resultValue.set('');
    this.unit.set('');
    this.referenceRange.set('');
    this.remarks.set('');
    this.formError.set('');
    this.successMessage.set('');
  }

  editResult(r: LabResult) {
    this.editingId.set(r.id);
    this.selectedRequestId.set(r.prescription_test);
    this.resultValue.set(r.result_value);
    this.unit.set(r.unit);
    this.referenceRange.set(r.reference_range);
    this.remarks.set(r.remarks);
    this.formError.set('');
    this.successMessage.set('');
  }

  closeResultForm() {
    this.selectedRequestId.set(null);
    this.editingId.set(null);
  }

  submitResult() {
    const requestId = this.selectedRequestId();
    const value = this.resultValue().trim();
    if (requestId === null || !value) {
      this.formError.set('Enter a result value.');
      return;
    }

    const changes = {
      result_value: value,
      unit: this.unit().trim(),
      reference_range: this.referenceRange().trim(),
      remarks: this.remarks().trim(),
    };
    const id = this.editingId();
    const request =
      id === null
        ? this.labService.submitResult({ prescription_test: requestId, ...changes })
        : this.labService.updateResult(id, changes);

    this.submittingResult.set(true);
    this.formError.set('');
    request.subscribe({
      next: () => {
        this.submittingResult.set(false);
        this.successMessage.set('Lab result saved.');
        this.closeResultForm();
        this.loadResults();
        this.loadRequests();
      },
      error: () => {
        this.submittingResult.set(false);
        this.formError.set('Unable to save the lab result.');
      },
    });
  }
}
