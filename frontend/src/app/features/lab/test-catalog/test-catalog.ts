import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { API_URL } from '../../../env/apiurl';
import { Button } from '../../../shared/ui/button/button';
import { Card } from '../../../shared/ui/card/card';
import { Input } from '../../../shared/ui/input/input';
import { Modal } from '../../../shared/ui/modal/modal';
import { Page } from '../../../shared/ui/page/page';
import { Column, Table } from '../../../shared/ui/table/table';

interface LabTest {
  id: number;
  test_name: string;
  unit_price: string;
  stock_left: number;
}

@Component({
  selector: 'app-test-catalog',
  imports: [Button, Card, Input, Modal, Page, Table],
  templateUrl: './test-catalog.html',
})
export class TestCatalog {
  private http = inject(HttpClient);
  private url = `${API_URL}/lab/tests/`;

  columns: Column<LabTest>[] = [
    { key: 'test_name', label: 'Test' },
    { key: 'unit_price', label: 'Price (₹)' },
    { key: 'stock_left', label: 'Stock' },
  ];
  tests = signal<LabTest[]>([]);
  loading = signal(false);
  error = signal('');
  showForm = signal(false);
  formError = signal('');
  saving = signal(false);

  name = signal('');
  price = signal('');
  stock = signal('');

  constructor() {
    this.load();
  }

  load() {
    this.loading.set(true);
    this.http.get<LabTest[]>(this.url).subscribe({
      next: (list) => {
        this.tests.set(list);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load tests.');
        this.loading.set(false);
      },
    });
  }

  open() {
    this.name.set('');
    this.price.set('');
    this.stock.set('0');
    this.formError.set('');
    this.showForm.set(true);
  }

  save(event: Event) {
    event.preventDefault();
    this.saving.set(true);
    this.formError.set('');
    const data = {
      test_name: this.name().trim(),
      unit_price: this.price(),
      stock_left: Number(this.stock()),
    };
    this.http.post(this.url, data).subscribe({
      next: () => {
        this.saving.set(false);
        this.showForm.set(false);
        this.load();
      },
      error: (err) => {
        this.saving.set(false);
        this.formError.set(
          err.status === 400 ? Object.values(err.error).flat().join(' ') : 'Could not save.',
        );
      },
    });
  }
}
