import { NgTemplateOutlet } from '@angular/common';
import { Component, TemplateRef, computed, contentChild, input, signal } from '@angular/core';
import { Button } from '../button/button';

export interface Column<T> {
  key: keyof T & string;
  label: string;
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const pad = (n: string | number) => String(n).padStart(2, '0');

// turns displayed dates back into something that sorts correctly
function sortable(value: unknown): string {
  const text = String(value ?? '');

  // 30/12/2026, 3:17:26 pm
  let m = text.match(/^(\d+)\/(\d+)\/(\d{4}), (\d+):(\d+):(\d+)\s?([ap]m)/i);
  if (m) {
    const hour = (Number(m[4]) % 12) + (m[7].toLowerCase() === 'pm' ? 12 : 0);
    return `${m[3]}-${pad(m[2])}-${pad(m[1])} ${pad(hour)}:${m[5]}:${m[6]}`;
  }

  // 29 Dec 2026
  m = text.match(/^(\d+) ([A-Za-z]{3,4}) (\d{4})$/);
  if (m) {
    return `${m[3]}-${pad(MONTHS.indexOf(m[2].slice(0, 3).toLowerCase()) + 1)}-${pad(m[1])}`;
  }

  return text;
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

  sortKey = signal<(keyof T & string) | null>(null);
  ascending = signal(true);

  sortedRows = computed(() => {
    const key = this.sortKey();
    if (!key) return this.rows();
    const direction = this.ascending() ? 1 : -1;
    return [...this.rows()].sort(
      (a, b) =>
        direction * sortable(a[key]).localeCompare(sortable(b[key]), undefined, { numeric: true }),
    );
  });

  sort(key: keyof T & string) {
    this.ascending.set(this.sortKey() === key ? !this.ascending() : true);
    this.sortKey.set(key);
    this.page.set(1);
  }
}
