import { NgTemplateOutlet } from '@angular/common';
import { Component, TemplateRef, computed, contentChild, input, signal } from '@angular/core';
import { Button } from '../button/button';

export interface Column<T> {
  key: keyof T & string;
  label: string;
}

@Component({
  selector: 'app-table',
  imports: [NgTemplateOutlet, Button],
  templateUrl: './table.html',
  styleUrl: './table.scss',
})
export class Table<T extends object> {
  columns = input.required<Column<T>[]>();
  rows = input.required<T[]>();
  loading = input(false);
  error = input('');
  emptyText = input('Nothing to show yet.');
  pageSize = input(10);

  actions = contentChild(TemplateRef);

  page = signal(1);
  totalPages = computed(() => Math.max(1, Math.ceil(this.rows().length / this.pageSize())));
  // stays in range if the list gets shorter
  current = computed(() => Math.min(this.page(), this.totalPages()));
  shownRows = computed(() => {
    const start = (this.current() - 1) * this.pageSize();
    return this.rows().slice(start, start + this.pageSize());
  });

  go(step: number) {
    this.page.set(this.current() + step);
  }
}
