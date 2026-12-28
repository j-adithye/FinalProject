import { NgTemplateOutlet } from '@angular/common';
import { Component, TemplateRef, contentChild, input } from '@angular/core';

export interface Column<T> {
  key: keyof T & string;
  label: string;
}

@Component({
  selector: 'app-table',
  imports: [NgTemplateOutlet],
  templateUrl: './table.html',
  styleUrl: './table.scss',
})
export class Table<T extends object> {
  columns = input.required<Column<T>[]>();
  rows = input.required<T[]>();
  loading = input(false);
  error = input('');
  emptyText = input('Nothing to show yet.');

  /** Optional <ng-template let-row> for buttons on each row. */
  actions = contentChild(TemplateRef);
}
