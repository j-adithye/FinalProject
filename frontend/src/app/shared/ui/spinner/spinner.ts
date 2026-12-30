import { Component, inject } from '@angular/core';
import { Loading } from '../../../core/loading';

@Component({
  selector: 'app-spinner',
  templateUrl: './spinner.html',
  styleUrl: './spinner.scss',
})
export class Spinner {
  loading = inject(Loading);
}
