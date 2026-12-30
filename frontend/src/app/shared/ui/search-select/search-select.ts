import { Component, computed, input, model, signal } from '@angular/core';

@Component({
  selector: 'app-search-select',
  templateUrl: './search-select.html',
  styleUrl: './search-select.scss',
})
export class SearchSelect {
  label = input.required<string>();
  options = input.required<{ value: string; label: string }[]>();
  value = model('');

  open = signal(false);
  query = signal('');

  selectedLabel = computed(() => this.options().find((o) => o.value === this.value())?.label ?? '');
  matches = computed(() => {
    const q = this.query().trim().toLowerCase();
    return this.options().filter((o) => o.label.toLowerCase().includes(q));
  });

  show() {
    this.query.set('');
    this.open.set(true);
  }

  type(event: Event) {
    this.query.set((event.target as HTMLInputElement).value);
    this.value.set('');
    this.open.set(true);
  }

  pick(value: string) {
    this.value.set(value);
    this.open.set(false);
  }

  enter(event: Event) {
    event.preventDefault();
    const first = this.matches()[0];
    if (this.open() && first) this.pick(first.value);
  }
}
