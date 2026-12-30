import { Component, input, model } from '@angular/core';

@Component({
  selector: 'app-select',
  templateUrl: './select.html',
  styleUrl: './select.scss',
})
export class Select {
  label = input.required<string>();
  options = input.required<{ value: string; label: string }[]>();
  error = input('');
  value = model('');

  onChange(event: Event) {
    this.value.set((event.target as HTMLSelectElement).value);
  }
}
