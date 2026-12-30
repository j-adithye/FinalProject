
import { Component, inject, signal } from '@angular/core';

import { Page } from '../../../shared/ui/page/page';
import { Card } from '../../../shared/ui/card/card';
import { Table, Column } from '../../../shared/ui/table/table';

import { LabService } from '../lab.service';
import {
  LabRequest,
  LabResult,
  LabResultCreate,
} from '../lab.models';

@Component({
  selector: 'app-lab-home',
  imports: [Page, Card, Table],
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
  successMessage = signal('');

  selectedRequestId = signal<number | null>(null);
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

  loadRequests() {
    this.loadingRequests.set(true);
    this.requestError.set('');

    this.labService.getRequests().subscribe({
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
    if (!confirm('Are you sure you want to issue this test?')) {
      return;
    }

    this.labService.issueRequest(id).subscribe({
      next: () => {
        this.successMessage.set('Test issued successfully.');
        this.loadRequests();
      },
      error: () => {
        this.requestError.set('Unable to issue test. Please try again.');
      },
    });
  }

  openResultForm(request: LabRequest) {
    this.selectedRequestId.set(request.id);
    this.resultValue.set('');
    this.unit.set('');
    this.referenceRange.set('');
    this.remarks.set('');
    this.successMessage.set('');
  }

  closeResultForm() {
    this.selectedRequestId.set(null);
  }

  submitResult() {
    const requestId = this.selectedRequestId();
    const value = this.resultValue().trim();

    if (requestId === null || !value) {
      this.resultError.set('Select a test and enter a result value.');
      return;
    }

    const data: LabResultCreate = {
      prescription_test: requestId,
      result_value: value,
      unit: this.unit().trim(),
      reference_range: this.referenceRange().trim(),
      remarks: this.remarks().trim(),
    };

    this.submittingResult.set(true);
    this.resultError.set('');

    this.labService.submitResult(data).subscribe({
      next: () => {
        this.submittingResult.set(false);
        this.successMessage.set('Lab result submitted successfully.');
        this.closeResultForm();
        this.loadResults();
        this.loadRequests();
      },
      error: () => {
        this.submittingResult.set(false);
        this.resultError.set('Unable to submit the lab result.');
      },
    });
  }
}
