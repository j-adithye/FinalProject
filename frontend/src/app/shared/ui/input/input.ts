import { Component, input, model } from '@angular/core';

@Component({
  selector: 'app-input',
  templateUrl: './input.html',
  styleUrl: './input.scss',
})
export class Input {
  label = input.required<string>();
  type = input<'text' | 'password' | 'email' | 'number' | 'date' | 'time'>('text');
  placeholder = input('');
  error = input('');
  value = model('');

  onInput(event: Event) {
    this.value.set((event.target as HTMLInputElement).value);
  }
}
