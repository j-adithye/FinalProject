import { HttpClient } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { API_URL } from '../../../env/apiurl';
import { Card } from '../../../shared/ui/card/card';
import { Input } from '../../../shared/ui/input/input';
import { Page } from '../../../shared/ui/page/page';
import { Column, Table } from '../../../shared/ui/table/table';

interface Entry {
  time: string;
  user: string;
  role: string;
  action: string;
}

@Component({
  selector: 'app-activity-log',
  imports: [Card, Input, Page, Table],
  templateUrl: './activity-log.html',
})
export class ActivityLog {
  columns: Column<Entry>[] = [
    { key: 'time', label: 'When' },
    { key: 'user', label: 'Who' },
    { key: 'role', label: 'Role' },
    { key: 'action', label: 'Event' },
  ];
  entries = signal<Entry[]>([]);
  search = signal('');
  loading = signal(true);
  error = signal('');

  rows = computed(() => {
    const q = this.search().trim().toLowerCase();
    return this.entries().filter((e) =>
      `${e.time} ${e.user} ${e.role} ${e.action}`.toLowerCase().includes(q),
    );
  });

  constructor() {
    inject(HttpClient)
      .get<Entry[]>(`${API_URL}/admin/logs/`)
      .subscribe({
        next: (list) => {
          this.entries.set(
            list.map((e) => ({ ...e, time: new Date(e.time).toLocaleString('en-IN') })),
          );
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Could not load the log.');
          this.loading.set(false);
        },
      });
  }
}
